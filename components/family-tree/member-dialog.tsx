'use client';

/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFamilyStore } from '@/stores/family-store';
import type { Person } from '@/types/family';
import { fileToDataUrl } from '@/lib/photo';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { PhotoCropper } from './photo-cropper';
import { getPersonAvatarUrl } from '@/lib/profile-assets';

const memberSchema = z.object({
  fullName: z.string().trim().min(1, 'Nama lengkap wajib diisi.'),
  nickname: z.string().optional(),
  gender: z.enum(['Laki-laki', 'Perempuan', 'Tidak disebutkan']),
  birthDate: z.string().optional(),
  birthPlace: z.string().optional(),
  occupation: z.string().optional(),
});

type MemberFormValues = z.infer<typeof memberSchema>;
type MemberDialogProps = { mode: 'spouse' | 'child' | 'edit' | 'relationship'; person?: Person; onClose: () => void };

function uploadPhotoWithProgress(file: File, memberId: string, onProgress: (progress: number) => void) {
  return new Promise<{ path: string; signedUrl?: string }>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/family/photo');
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onerror = () => reject(new Error('Upload foto gagal.'));
    xhr.onload = () => {
      try {
        const body = JSON.parse(xhr.responseText) as { path?: string; signedUrl?: string; error?: string };
        if (xhr.status >= 200 && xhr.status < 300 && body.path) resolve({ path: body.path, signedUrl: body.signedUrl });
        else reject(new Error(body.error ?? 'Upload foto gagal.'));
      } catch {
        reject(new Error('Respons upload foto tidak valid.'));
      }
    };
    const form = new FormData();
    form.append('memberId', memberId);
    form.append('file', file);
    xhr.send(form);
  });
}

export function MemberDialog({ mode, person, onClose }: MemberDialogProps) {
  const updatePerson = useFamilyStore((state) => state.updatePerson);
  const removePhoto = useFamilyStore((state) => state.removePhoto);
  const addSpouse = useFamilyStore((state) => state.addSpouse);
  const addChild = useFamilyStore((state) => state.addChild);
  const moveChild = useFamilyStore((state) => state.moveChild);
  const familyUnits = useFamilyStore((state) => state.familyUnits);
  const persons = useFamilyStore((state) => state.persons);
  const [avatarUrl, setAvatarUrl] = useState(mode === 'edit' ? person?.avatarUrl : undefined);
  const [remoteAvatarPath, setRemoteAvatarPath] = useState<string>();
  const [cropFile, setCropFile] = useState<File>();
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const currentParentUnit = person ? familyUnits.find((unit) => unit.childIds.includes(person.id)) : undefined;
  const [targetUnitId, setTargetUnitId] = useState(currentParentUnit?.id ?? '');
  const [submitError, setSubmitError] = useState('');
  const { register, handleSubmit, reset, formState: { errors } } = useForm<MemberFormValues>({
    resolver: zodResolver(memberSchema),
    defaultValues: {
      fullName: mode === 'edit' || mode === 'relationship' ? person?.fullName ?? '' : '',
      nickname: mode === 'edit' ? person?.nickname ?? '' : '',
      gender: mode === 'edit' ? person?.gender ?? 'Tidak disebutkan' : 'Tidak disebutkan',
      birthDate: mode === 'edit' ? person?.birthDate ?? '' : '',
      birthPlace: mode === 'edit' ? person?.birthPlace ?? '' : '',
      occupation: mode === 'edit' ? person?.occupation ?? '' : '',
    },
  });

  useEffect(() => {
    if (mode === 'edit' && person) {
      reset({
        fullName: person.fullName,
        nickname: person.nickname ?? '',
        gender: person.gender,
        birthDate: person.birthDate ?? '',
        birthPlace: person.birthPlace ?? '',
        occupation: person.occupation ?? '',
      });
      setAvatarUrl(person.avatarUrl);
      setRemoteAvatarPath(undefined);
    }
  }, [mode, person, reset]);

  const title = mode === 'spouse' ? 'Tambah pasangan' : mode === 'child' ? 'Tambah anak' : mode === 'relationship' ? 'Perbaiki hubungan orang tua' : 'Edit profil';

  const handlePhoto = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;
    setSubmitError('');
    setCropFile(file);
  };

  const handleCroppedPhoto = async (file: File) => {
    setCropFile(undefined);
    try {
      setSubmitError('');
      if (isSupabaseConfigured && mode === 'edit' && person) {
        setUploading(true);
        setUploadProgress(0);
        const body = await uploadPhotoWithProgress(file, person.id, setUploadProgress);
        setRemoteAvatarPath(body.path);
        setAvatarUrl(body.signedUrl);
      } else {
        setAvatarUrl(await fileToDataUrl(file));
      }
    } catch (photoError) {
      setSubmitError(photoError instanceof Error ? photoError.message : 'Foto tidak dapat diproses.');
    } finally {
      setUploading(false);
    }
  };

  const removeCurrentPhoto = () => {
    setAvatarUrl(undefined);
    setRemoteAvatarPath(undefined);
    if (mode === 'edit' && person && isSupabaseConfigured) removePhoto(person.id);
  };

  const submit = (values: MemberFormValues) => {
    setSubmitError('');
    if (mode === 'relationship') {
      if (!person || !targetUnitId || !moveChild(person.id, targetUnitId)) {
        setSubmitError('Family unit tujuan tidak valid.');
        return;
      }
      onClose();
      return;
    }

    const base: Omit<Person, 'id' | 'generation' | 'simulation'> = {
      fullName: values.fullName,
      nickname: values.nickname || undefined,
      gender: values.gender,
      birthDate: values.birthDate || undefined,
      birthPlace: values.birthPlace || undefined,
      occupation: values.occupation || undefined,
      isAlive: true,
    };

    if (!isSupabaseConfigured) base.avatarUrl = avatarUrl;
    else if (mode === 'edit' && remoteAvatarPath) base.avatarUrl = remoteAvatarPath;
    else if (mode !== 'edit' && avatarUrl) base.avatarUrl = avatarUrl;

    if (mode === 'edit' && person) updatePerson(person.id, base);
    else if (person && mode === 'spouse') {
      if (!addSpouse(person.id, base)) {
        setSubmitError('Pasangan tidak dapat ditambahkan.');
        return;
      }
    } else if (person && mode === 'child') {
      if (!addChild(person.id, base)) {
        setSubmitError('Tambah anak hanya tersedia untuk anggota yang memiliki pasangan.');
        return;
      }
    }
    onClose();
  };

  return (
    <>
      <div className="modal-backdrop" onClick={onClose}>
        <div className="modal" role="dialog" aria-modal="true" aria-label={title} onClick={(event) => event.stopPropagation()}>
          <button className="drawer-close" type="button" onClick={onClose} aria-label="Tutup"><X size={16} /></button>
          <h3 className="serif">{title}</h3>
          <p>{mode === 'child' ? 'Anak akan ditempatkan pada family unit pasangan yang dipilih.' : mode === 'relationship' ? 'Pilih family unit orang tua baru untuk anggota ini.' : 'Informasi tambahan bersifat opsional dan dapat dilengkapi kapan saja.'}</p>

          <form onSubmit={handleSubmit(submit)}>
            {mode === 'relationship' ? (
              <div className="form-field full">
                <label htmlFor="targetUnit">Family unit orang tua</label>
                <select id="targetUnit" value={targetUnitId} onChange={(event) => setTargetUnitId(event.target.value)}>
                  <option value="">Pilih family unit...</option>
                  {familyUnits.filter((unit) => unit.partnerIds.length === 2 && unit.id !== currentParentUnit?.id && !unit.partnerIds.includes(person?.id ?? '')).map((unit) => (
                    <option key={unit.id} value={unit.id}>{unit.partnerIds.map((id) => persons.find((item) => item.id === id)?.fullName).filter(Boolean).join(' & ')}</option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="form-grid">
                <div className="form-field full">
                  <label htmlFor="fullName">Nama lengkap *</label>
                  <input id="fullName" {...register('fullName')} autoFocus />
                  {errors.fullName && <span className="error-text">{errors.fullName.message}</span>}
                </div>
                <div className="form-field"><label htmlFor="nickname">Nama panggilan</label><input id="nickname" {...register('nickname')} /></div>
                <div className="form-field"><label htmlFor="gender">Jenis kelamin</label><select id="gender" {...register('gender')}><option>Laki-laki</option><option>Perempuan</option><option>Tidak disebutkan</option></select></div>
                <div className="form-field"><label htmlFor="birthDate">Tanggal lahir</label><input id="birthDate" type="date" {...register('birthDate')} /></div>
                <div className="form-field"><label htmlFor="birthPlace">Tempat lahir</label><input id="birthPlace" {...register('birthPlace')} /></div>
                <div className="form-field"><label htmlFor="occupation">Pekerjaan</label><input id="occupation" {...register('occupation')} /></div>
                <div className="form-field full">
                  <label htmlFor="avatar">Foto profil (opsional)</label>
                  <input id="avatar" type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhoto} disabled={uploading} />
                  <small className="photo-field-note">{uploading ? `Mengunggah foto ${uploadProgress}%...` : isSupabaseConfigured ? 'Foto akan dipotong square lalu disimpan ke Supabase Storage.' : 'Foto akan dipotong square sebelum disimpan.'}</small>
                  {uploading && <progress value={uploadProgress} max="100" style={{ width: '100%' }} />}
                  {(avatarUrl || (mode === 'edit' && person ? getPersonAvatarUrl(person) : undefined)) && <div className="photo-field-preview"><img src={avatarUrl || getPersonAvatarUrl(person)} alt="Pratinjau foto" /><button type="button" className="button-secondary" onClick={removeCurrentPhoto}>Hapus foto</button></div>}
                </div>
              </div>
            )}
            {submitError && <div className="error-text" style={{ marginTop: 12 }}>{submitError}</div>}
            <div className="modal-actions"><button type="button" className="button-secondary" onClick={onClose}>Batal</button><button type="submit" className="button-primary">Simpan</button></div>
          </form>
        </div>
      </div>

      {cropFile && <PhotoCropper file={cropFile} onCancel={() => setCropFile(undefined)} onComplete={handleCroppedPhoto} />}
    </>
  );
}

