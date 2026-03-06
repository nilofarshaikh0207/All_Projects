# 🏢 BNT Cloud Portal (BCP)

Bnt Cloud Portal is a centralized web platform designed to **manage configuration settings across all Bnt products**, including Terminal configurations. It provides a user-friendly interface for interacting with backend services that securely store configuration data in a centralized database.

---

## 📦 Project Structure

This project is divided into 3 main modules:

### 1. `frontend`
- Built using **Angular**.
- Provides a responsive UI to manage terminal devices and acquirers.

### 2. `backend`
- Developed with **Spring Boot**.
- Handles all API requests, authentication, business logic, and interactions with the database.

### 3. `data-client`
- Also built with **Spring Boot**.
- Responsible for saving device data into the external `ATM-SERVER, HSM and Switch` project databases.

---

## 🛠️ Tools Needed

Make sure you have the following tools installed:

| Tool | Version |
|------|---------|
| Java | JDK 21 |
| Node.js | 18.20.7 |
| Angular CLI | 15.2.11 |
| MySQL | Latest |
| Git | Latest |
| IDE | VS Code / IntelliJ / any other preferred IDE |

---

## 🏗️ Build Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/BNT-Cennox/bnt-cloud-portal.git
```

### 2. Open the Project in IDE
- Open your IDE (VS Code / IntelliJ)
- Load the project folder
  
### 3. Build BCP Project
- Open CMD in ```bnt-cloud-portal``` directory.
- Build the project using:
```bash
build.bat
 ```
---

### 3. Build Dataclient Project
- Open CMD in ```bnt-cloud-portal\dataclient``` directory.
- Build the project using:
```bash
build.bat
 ```
---

## 🚀 Run Instructions

### 🖥️ A) Run Locally

#### 1. Create MySQL Database
Open MySQL Workbench or CLI and execute:
```bash
CREATE DATABASE bcp_db;
```
_⚠️ Ensure MySQL credentials in `application.yml` or `application.properties` match your local setup. Update them if database username, password, or port changes._

#### 2. Run Backend Project
- After a successful build, CMD in ```bnt-cloud-portal``` directory:
```bash
start.bat
```

#### 2. Run Frontend Project
- Open CMD in ```bnt-cloud-portal\frontend``` directory:
```bash
ng serve
```

#### 2. Run Dataclient Project
- Open CMD in ```bnt-cloud-portal\dataclient``` directory:
```bash
start.bat
```

- Swagger UI for testing backend APIs:
  👉 http://localhost:8081/swagger-ui/index.html

- Access the UI in your browser:
👉 http://localhost:4200

### 🐳 B) Run Using Docker
- After a successful build use below commands to run project
```bash
docker compose build

docker compose up
```





