#!/bin/bash
echo "Installing dependencies..."
npm install
cd frontend && npm install && cd ..
cd backend && pip3 install -r requirements.txt -q && cd ..
echo "Starting RetailCo on http://localhost:3000 ..."
npm run dev
