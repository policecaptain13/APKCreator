
FROM mingc/android-build-box:1.27.0
RUN curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt-get install -y nodejs
WORKDIR /app
COPY backend/package*.json ./
RUN npm install
RUN npm install -g @bubblewrap/cli@1.25.0
COPY backend/ ./
RUN mkdir -p public
COPY frontend/index.html public/index.html
RUN keytool -genkey -v -keystore /root/.android/debug.keystore -storepass android -alias androiddebugkey -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug,O=Android,C=US" -noprompt || true
EXPOSE 3000
CMD ["node", "server.js"]
