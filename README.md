

# 🏥 Hospital Management System

## Project Overview

The **Hospital Management System** is a web-based application developed to simplify and manage patient records in a hospital. It provides an easy-to-use interface for adding, viewing, updating and deleting patient details.

The application also provides report generation facilities to search patient records based on admission dates, ailments and assigned doctors.

## Features

### 1. Patient Management
- Add new patient records.
- View all registered patients.
- Update existing patient information.
- Delete patient records.
- Automatically generate unique Patient IDs.
- Calculate patient age using Date of Birth.

### 2. Patient Details
The system maintains the following information:
- Patient ID
- Patient Name
- Date of Birth
- Age (automatically calculated)
- Gender
- Admission Date
- Ailment
- Assigned Doctor

### 3. Input Validation
- Patient name accepts alphabets and spaces only.
- Numbers and special characters are not allowed in patient names.
- Required fields are validated.
- Date fields are validated.
- Validation is applied when adding and updating patients.

### 4. Search and Sorting
- Search patients using Patient ID or Patient Name.
- Sort patient records by different columns.
- Clear search results easily.
- Navigate records using pagination.

### 5. Reports
- Generate admission reports using a date range.
- Search patient records by ailment.
- Search patient records by doctor.
- View patient counts for each doctor.

### 6. User Interface
- Responsive web interface.
- Bootstrap-based design.
- Add and Update patient forms.
- Confirmation before deleting records.
- Success and error notifications.
- Refresh patient records.

## Technologies Used

| Technology | Purpose |
|---|---|
| Java | Backend programming |
| Spring Boot | Backend framework |
| Spring Data JPA | Database operations |
| REST API | Communication between frontend and backend |
| MySQL | Database |
| HTML5 | Web page structure |
| CSS3 | Styling |
| JavaScript | Frontend functionality |
| Bootstrap 5 | Responsive user interface |
| Maven | Project and dependency management |
| Docker | Application containerization |
| Railway | Cloud deployment |

## System Architecture

The application follows a layered architecture:

1. **Frontend:** HTML, CSS, JavaScript and Bootstrap 5.
2. **Controller Layer:** Handles HTTP requests and responses.
3. **Service Layer:** Handles business logic.
4. **Repository Layer:** Performs database operations using Spring Data JPA.
5. **Database:** MySQL stores patient information.

## Database Details

**Database Name:** `hospitaldb`

**Table Name:** `Patients`

The Patients table contains:
- PatientID – Primary Key with Auto Increment
- PatientName
- DateOfBirth
- Gender
- AdmissionDate
- Ailment
- AssignedDoctor

## REST API Endpoints

Base URL: `/api/v1/patients`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Get all patients |
| GET | `/{patientId}` | Get patient by ID |
| GET | `/next-id` | Get next patient ID |
| POST | `/` | Add a new patient |
| PUT | `/{patientId}` | Update patient details |
| DELETE | `/{patientId}` | Delete a patient |
| GET | `/reports/admissions` | Admission date report |
| GET | `/reports/ailment` | Search by ailment |
| GET | `/reports/doctor` | Search by doctor |
| GET | `/reports/doctor-counts` | Patient count by doctor |

## Installation and Execution

### Prerequisites
- Java Development Kit (JDK)
- MySQL Server
- Eclipse IDE or another Java IDE
- Maven

### Steps

1. Clone or download this repository.
2. Open the project in Eclipse.
3. Create the MySQL database named `hospitaldb`.
4. Configure the MySQL username and password in `application.properties`.
5. Update the database configuration according to your environment.
6. Run `HospitalManagementApplication.java` as a Spring Boot application.
7. Open your browser and visit:

`http://localhost:8080/`

## Project Deployment

The application is deployed using **Railway** with Docker and GitHub integration.

The deployed application can be accessed through its public Railway URL.

## Project Objective

The main objective of this project is to develop a simple and efficient hospital patient management application that reduces manual record maintenance and makes patient information easier to manage and retrieve.

## Future Enhancements

- Patient appointment scheduling.
- Doctor login and authentication.
- Patient medical history management.
- Medicine and billing management.
- Role-based access control.

## Author

**Chaithra**  

# Project Screenshots

### 1. Home Page
![Home Page](homepage.png)

### 2. Add Patient
![Add Patient](add_patient.png)

### 3. Update Patient
![Update Patient](update_patient.png)

### 4. Delete Patient
![Delete Patient](delete.png)

### 5. Report
![Report](homepage.png)

### 6. Report By Admission Date
![Report By Admission Date](Report_By_Admissiondate.png)

### 7. Report By Ailment
![Report By Ailment](display_ailment.png)

### 8. Report By Doctor
![Report By Doctor](display_by_doctorname.png)

Deployment Link - [hospital-management-system-production-d0c0867a.up.railway.app](https://hospital-management-system-production-d0c0867a.up.railway.app/)


