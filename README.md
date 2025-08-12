# ELEC4712/ELEC4713 - Blockchain-Powered Identity Management Application

## Table of Contents
1. [Set Up the Tools and Technologies](#set-up-the-tools-and-technologies)
   - [Set Up the Development Environment](#set-up-the-development-environment)
   - [Set Up Docker and Docker Desktop](#set-up-docker-and-docker-desktop)
   - [Set Up SQL and SQL Workbench](#set-up-sql-and-sql-workbench)
   - [Set Up the Project Locally](#set-up-the-project-locally)
   - [Install the ReactJS Dependencies](#install-the-reactjs-dependencies)
   - [Install the Node.js Dependencies](#install-the-nodejs-dependencies)
   - [Build and Install 'indy-sdk' Node.js Dependency](#build-and-install-indy-sdk-nodejs-dependency)
   - [Run the Decentralized-Blockchain-IDM Application](#run-the-decentralized-blockchain-idm-application)
2. [User Interface (Output)](#user-interface-output)

## Set Up the Tools and Technologies
### Set Up the Development Environment:  
1. Download and install **Node.js** from its official website [Node.js - Download](https://nodejs.org/en/download). Downloading and installing Node.js automatically includes the npm (Node Package Manager).

### Set Up the Docker and Docker Desktop:
1. Download and install the **Docker Desktop** from the [Docker Docs official website](https://docs.docker.com/get-docker/), which includes the installation of the Docker for the selected platform.
2. Check if the Docker Desktop got installed by seeing if the engine is running, as show in the image below:
![Docker Desktop](images/Docker.png)

### Set Up the SQL and SQL Workbench:
1. Download and install **SQL** for the selected platform from the [SQL Workbench official website](https://dev.mysql.com/downloads/workbench/).
2. Open the **SQL Workbench** to create a connection by adding the required details as show in the image below:
![SQL Workbench](images/SQLWorkbench.png)
3. To log into the created connection, use the default password set to ‘password’ or create a more secure password. 

### Set Up the Project Locally:
1. To set up the Project Locally, run the following **'git command'**:
```bash
git clone https://github.sydney.edu.au/slam7511/Decentralized-Blockchain-IDM.git
``` 
or download the source code ZIP folder.

### Install the ReactJS Dependencies:
1. Install the following ReactJS Dependencies by running the following **'git commands'** in the given order from the **root folder** of the cloned repository:
```bash
cd decentralized-idm-app
npm install
npm install axios
npm install react-router-dom
npm install validator
```

### Install the Node.js Dependencies:
2. Install the following Node.js dependencies by running the following **'git commands'** in the given order from the **root folder** of the cloned repository:
```bash
cd decentralized-blockchain-idm
npm install express
npm install cors
npm install mysql2
```

### Build and Install 'indy-sdk' Node.js Dependency:
1. Use the [Building Indy SDK Guide](https://hyperledger-indy.readthedocs.io/projects/sdk/en/latest/docs/build-guides/index.html) to build the Indy-SDK based on the selected platform. Carry out the build inside the libindy folder of the indy-sdk folder in the root folder.
2. Use the [Installation Guide](https://github.com/hyperledger-archives/indy-sdk/blob/v1.16.0/wrappers/nodejs/README.md#installing) to install the indy-sdk dependency for the Node.js wrapper by navigating to the Node.js project.
3. Before moving on, make sure 'indy-sdk' folder is found in the node_modules of the Node.js project folder: **'decentralized-blockchain-idm'**.

### Run the Decentralized-Blockchain-IDM Application:
1. Open 2 Command Line Interfaces (CLI) side-by-side.
2. In the first CLI, to start the Server, run the following **'git commands'** in the given order from the **root folder** of the cloned repository:
```bash
cd decentralized-blockchain-idm
cd src
node server.js
```
3. In the second CLI, to run the User Interface alongside with the running Server, run the following **'git commands'** in the given order from the **root folder** of the cloned repository:
```bash
cd decentralized-idm-app
npm run build
npm start
```
4. Navigate to the URL ```http://localhost:3000/``` to start using the Blockchain-based Identity Management Application.

## User Interface (Output)
### Home Dashboard
![Home Dashboard](images/HomeDashboard.png)

### Register
![Register](images/Register1.png)
![Register](images/Register2.png)

### Login
![Login](images/Login.png)

### User Dashboard
![User Dashboard](images/UserDashboard.png)

### Profile
![Profile](images/Profile.png)

### Transactions
![Transaction](images/Transactions.png)

### Settings
![Settings](images/Settings1.png)
![Settings](images/Settings2.png)

### Help and Support
![Help and Support](images/HelpAndSupport1.png)
![Help and Support](images/HelpAndSupport2.png)