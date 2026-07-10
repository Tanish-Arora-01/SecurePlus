FROM node:20-slim

WORKDIR /app

# Install dependencies first for better caching
COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

# Expose the API port
EXPOSE 5000

# Start the server
CMD ["npm", "start"]
