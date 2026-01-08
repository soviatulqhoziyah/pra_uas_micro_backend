# Gunakan Node versi ringan
FROM node:18-alpine

# Set folder kerja di dalam container
WORKDIR /app

# Copy package.json dulu (biar cache efisien)
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy semua kodingan ke dalam container
COPY . .

# Expose port (sesuai env nanti)
EXPOSE 4000

# Jalankan aplikasi
CMD ["node", "src/index.js"]