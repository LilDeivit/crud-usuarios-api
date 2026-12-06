# Imagen base ligera con servidor web Nginx
FROM nginx:alpine

# Copia los archivos estaticos de la aplicacion al directorio publico de Nginx
COPY index.html /usr/share/nginx/html/
COPY css/ /usr/share/nginx/html/css/
COPY js/ /usr/share/nginx/html/js/

# Expone el puerto HTTP por defecto del contenedor
EXPOSE 80

# Inicia Nginx en primer plano dentro del contenedor
CMD ["nginx", "-g", "daemon off;"]