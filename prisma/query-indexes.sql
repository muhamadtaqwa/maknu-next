-- MariaDB indexes for existing MAK NU databases. Safe to run again.
CREATE INDEX IF NOT EXISTS pembayaran_created_at_id_idx ON pembayaran (created_at, id);
CREATE INDEX IF NOT EXISTS pembayaran_jenis_nis_id_idx ON pembayaran (jenis, nis, id);
CREATE INDEX IF NOT EXISTS pembayaran_jenis_nama_nis_idx ON pembayaran (jenis, nama_pembayaran, nis);
CREATE INDEX IF NOT EXISTS pembayaran_nis_idx ON pembayaran (nis);
CREATE INDEX IF NOT EXISTS logins_created_at_idx ON logins (created_at);
CREATE INDEX IF NOT EXISTS presensi_guru_tanggal_idx ON presensi_guru (tanggal);
CREATE INDEX IF NOT EXISTS presensi_guru_guru_id_tanggal_idx ON presensi_guru (guru_id, tanggal);
CREATE INDEX IF NOT EXISTS presensi_siswa_tanggal_idx ON presensi_siswa (tanggal);
CREATE INDEX IF NOT EXISTS presensi_siswa_nis_tanggal_idx ON presensi_siswa (nis, tanggal);
