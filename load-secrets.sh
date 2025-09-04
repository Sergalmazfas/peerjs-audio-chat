#!/bin/bash
# Подстановка значений по умолчанию, если секреты пусты или недоступны
touch .env
gcloud secrets versions access latest --secret=PEERJS_KEY > .env.tmp 2>/dev/null && echo "PEERJS_KEY=$(cat .env.tmp)" >> .env || echo "PEERJS_KEY=talkhint-peer-key" >> .env
gcloud secrets versions access latest --secret=PEERJS_PORT > .env.tmp 2>/dev/null && echo "PEERJS_PORT=$(cat .env.tmp)" >> .env || echo "PEERJS_PORT=8080" >> .env
gcloud secrets versions access latest --secret=PEERJS_PATH > .env.tmp 2>/dev/null && echo "PEERJS_PATH=$(cat .env.tmp)" >> .env || echo "PEERJS_PATH=/peerjs" >> .env
rm -f .env.tmp
