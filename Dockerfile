FROM node:22-alpine
WORKDIR /app
COPY . .
EXPOSE 8050
CMD ["node", "src/cli.js", "serve", "--port", "8050"]
EOF
echo written