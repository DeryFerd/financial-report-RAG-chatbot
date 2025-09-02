# Gunakan image dasar Python 3.9
FROM python:3.9-slim

# Tetapkan direktori kerja di dalam container
WORKDIR /app

# --- [BAGIAN BARU] BUAT DIREKTORI & BERI IZIN ---
# Buat direktori yang dibutuhkan oleh aplikasi
RUN mkdir -p /app/temp_uploads

# Ganti kepemilikan direktori kerja ke user non-root 'user'
# User 'user' (uid 1000) secara default ada di image ini
RUN chown -R 1000:1000 /app

# Ganti ke user non-root
USER 1000
# --- Akhir Bagian Baru ---


# Salin file requirements dulu untuk caching yang lebih efisien
COPY requirements.txt .

# Install semua library Python yang dibutuhkan
RUN pip install --no-cache-dir -r requirements.txt

# Salin semua sisa kode backend ke dalam container
COPY . .

# Beri tahu Docker port mana yang akan diekspos oleh aplikasi kita
EXPOSE 8000

# Perintah untuk menjalankan server FastAPI saat container dimulai
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
