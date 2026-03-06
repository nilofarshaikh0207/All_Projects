FROM openjdk:21
WORKDIR /app
COPY /build/libs/toastMasters-0.0.1-SNAPSHOT.jar toastmasters.jar
EXPOSE 8080
ENTRYPOINT ["java","-jar","toastmasters.jar"]