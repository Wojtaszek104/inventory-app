# layer 1
FROM node:20.11.1-slim 

# layer 2
WORKDIR /app/ui

# layer 3... install deps first to cache them. second arg is current WORKDIR 
COPY package.json .

RUN yarn install 

COPY . ./

ENV PORT=5173

EXPOSE 5173

# doesnt start up a shell session instead of RUN
CMD ["yarn", "dev",  "--", "--host", "0.0.0.0", "--port", "5173"]

# after building it, e.g. docker build -t ionajda/mmb:1.0 . we can use it as a
# base image to create other images, or use it to run a container
# docker push

# also we need to expose the port to the host machine