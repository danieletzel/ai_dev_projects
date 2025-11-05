from fastapi import FastAPI, HTTPException, APIRouter
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, date
import json
import os

app = FastAPI(title="CRM Médico Simples")
router = APIRouter(prefix="/crm")

# Configurar CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Diretório para armazenar dados
DATA_DIR = "/app/crm_data"
os.makedirs(DATA_DIR, exist_ok=True)

# Arquivos de dados
PATIENTS_FILE = os.path.join(DATA_DIR, "patients.json")
DOCTORS_FILE = os.path.join(DATA_DIR, "doctors.json")
APPOINTMENTS_FILE = os.path.join(DATA_DIR, "appointments.json")

# Inicializar arquivos se não existirem
for file_path in [PATIENTS_FILE, DOCTORS_FILE, APPOINTMENTS_FILE]:
    if not os.path.exists(file_path):
        with open(file_path, "w") as f:
            json.dump([], f)

# ==================== MODELOS ====================

class Patient(BaseModel):
    id: Optional[int] = None
    name: str
    cpf: str
    birth_date: str
    phone: str
    email: Optional[str] = None
    address: Optional[str] = None
    medical_history: Optional[str] = None
    allergies: Optional[str] = None
    created_at: Optional[str] = None

class Doctor(BaseModel):
    id: Optional[int] = None
    name: str
    crm: str
    specialty: str
    phone: str
    email: Optional[str] = None
    created_at: Optional[str] = None

class Appointment(BaseModel):
    id: Optional[int] = None
    patient_id: int
    doctor_id: int
    appointment_date: str
    appointment_time: str
    reason: str
    notes: Optional[str] = None
    status: str = "agendada"  # agendada, realizada, cancelada
    created_at: Optional[str] = None

# ==================== FUNÇÕES AUXILIARES ====================

def load_data(file_path: str) -> List:
    with open(file_path, "r") as f:
        return json.load(f)

def save_data(file_path: str, data: List):
    with open(file_path, "w") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

def get_next_id(data: List) -> int:
    if not data:
        return 1
    return max([item.get("id", 0) for item in data]) + 1

# ==================== ENDPOINTS PACIENTES ====================

@router.get("/patients/")
def list_patients():
    """Lista todos os pacientes"""
    patients = load_data(PATIENTS_FILE)
    return {"patients": patients, "total": len(patients)}

@router.get("/patients/{patient_id}")
def get_patient(patient_id: int):
    """Obtém um paciente específico"""
    patients = load_data(PATIENTS_FILE)
    patient = next((p for p in patients if p["id"] == patient_id), None)
    if not patient:
        raise HTTPException(status_code=404, detail="Paciente não encontrado")
    return patient

@router.post("/patients/")
def create_patient(patient: Patient):
    """Cria um novo paciente"""
    patients = load_data(PATIENTS_FILE)

    # Verificar CPF duplicado
    if any(p["cpf"] == patient.cpf for p in patients):
        raise HTTPException(status_code=400, detail="CPF já cadastrado")

    patient_dict = patient.dict()
    patient_dict["id"] = get_next_id(patients)
    patient_dict["created_at"] = datetime.now().isoformat()

    patients.append(patient_dict)
    save_data(PATIENTS_FILE, patients)

    return {"message": "Paciente criado com sucesso", "patient": patient_dict}

@router.put("/patients/{patient_id}")
def update_patient(patient_id: int, patient: Patient):
    """Atualiza um paciente"""
    patients = load_data(PATIENTS_FILE)

    index = next((i for i, p in enumerate(patients) if p["id"] == patient_id), None)
    if index is None:
        raise HTTPException(status_code=404, detail="Paciente não encontrado")

    patient_dict = patient.dict()
    patient_dict["id"] = patient_id
    patient_dict["created_at"] = patients[index].get("created_at")

    patients[index] = patient_dict
    save_data(PATIENTS_FILE, patients)

    return {"message": "Paciente atualizado com sucesso", "patient": patient_dict}

@router.delete("/patients/{patient_id}")
def delete_patient(patient_id: int):
    """Deleta um paciente"""
    patients = load_data(PATIENTS_FILE)

    # Verificar se tem consultas agendadas
    appointments = load_data(APPOINTMENTS_FILE)
    if any(a["patient_id"] == patient_id and a["status"] == "agendada" for a in appointments):
        raise HTTPException(status_code=400, detail="Não é possível deletar paciente com consultas agendadas")

    patients = [p for p in patients if p["id"] != patient_id]
    save_data(PATIENTS_FILE, patients)

    return {"message": "Paciente deletado com sucesso"}

# ==================== ENDPOINTS MÉDICOS ====================

@router.get("/doctors/")
def list_doctors():
    """Lista todos os médicos"""
    doctors = load_data(DOCTORS_FILE)
    return {"doctors": doctors, "total": len(doctors)}

@router.get("/doctors/{doctor_id}")
def get_doctor(doctor_id: int):
    """Obtém um médico específico"""
    doctors = load_data(DOCTORS_FILE)
    doctor = next((d for d in doctors if d["id"] == doctor_id), None)
    if not doctor:
        raise HTTPException(status_code=404, detail="Médico não encontrado")
    return doctor

@router.post("/doctors/")
def create_doctor(doctor: Doctor):
    """Cria um novo médico"""
    doctors = load_data(DOCTORS_FILE)

    # Verificar CRM duplicado
    if any(d["crm"] == doctor.crm for d in doctors):
        raise HTTPException(status_code=400, detail="CRM já cadastrado")

    doctor_dict = doctor.dict()
    doctor_dict["id"] = get_next_id(doctors)
    doctor_dict["created_at"] = datetime.now().isoformat()

    doctors.append(doctor_dict)
    save_data(DOCTORS_FILE, doctors)

    return {"message": "Médico criado com sucesso", "doctor": doctor_dict}

@router.put("/doctors/{doctor_id}")
def update_doctor(doctor_id: int, doctor: Doctor):
    """Atualiza um médico"""
    doctors = load_data(DOCTORS_FILE)

    index = next((i for i, d in enumerate(doctors) if d["id"] == doctor_id), None)
    if index is None:
        raise HTTPException(status_code=404, detail="Médico não encontrado")

    doctor_dict = doctor.dict()
    doctor_dict["id"] = doctor_id
    doctor_dict["created_at"] = doctors[index].get("created_at")

    doctors[index] = doctor_dict
    save_data(DOCTORS_FILE, doctors)

    return {"message": "Médico atualizado com sucesso", "doctor": doctor_dict}

@router.delete("/doctors/{doctor_id}")
def delete_doctor(doctor_id: int):
    """Deleta um médico"""
    doctors = load_data(DOCTORS_FILE)

    # Verificar se tem consultas agendadas
    appointments = load_data(APPOINTMENTS_FILE)
    if any(a["doctor_id"] == doctor_id and a["status"] == "agendada" for a in appointments):
        raise HTTPException(status_code=400, detail="Não é possível deletar médico com consultas agendadas")

    doctors = [d for d in doctors if d["id"] != doctor_id]
    save_data(DOCTORS_FILE, doctors)

    return {"message": "Médico deletado com sucesso"}

# ==================== ENDPOINTS CONSULTAS ====================

@router.get("/appointments/")
def list_appointments(status: Optional[str] = None):
    """Lista todas as consultas"""
    appointments = load_data(APPOINTMENTS_FILE)

    if status:
        appointments = [a for a in appointments if a["status"] == status]

    # Enriquecer com dados de paciente e médico
    patients = load_data(PATIENTS_FILE)
    doctors = load_data(DOCTORS_FILE)

    for appointment in appointments:
        patient = next((p for p in patients if p["id"] == appointment["patient_id"]), None)
        doctor = next((d for d in doctors if d["id"] == appointment["doctor_id"]), None)

        appointment["patient_name"] = patient["name"] if patient else "Desconhecido"
        appointment["doctor_name"] = doctor["name"] if doctor else "Desconhecido"
        appointment["doctor_specialty"] = doctor["specialty"] if doctor else ""

    return {"appointments": appointments, "total": len(appointments)}

@router.get("/appointments/{appointment_id}")
def get_appointment(appointment_id: int):
    """Obtém uma consulta específica"""
    appointments = load_data(APPOINTMENTS_FILE)
    appointment = next((a for a in appointments if a["id"] == appointment_id), None)

    if not appointment:
        raise HTTPException(status_code=404, detail="Consulta não encontrada")

    # Enriquecer com dados
    patients = load_data(PATIENTS_FILE)
    doctors = load_data(DOCTORS_FILE)

    patient = next((p for p in patients if p["id"] == appointment["patient_id"]), None)
    doctor = next((d for d in doctors if d["id"] == appointment["doctor_id"]), None)

    appointment["patient_name"] = patient["name"] if patient else "Desconhecido"
    appointment["doctor_name"] = doctor["name"] if doctor else "Desconhecido"

    return appointment

@router.post("/appointments/")
def create_appointment(appointment: Appointment):
    """Cria uma nova consulta"""
    appointments = load_data(APPOINTMENTS_FILE)
    patients = load_data(PATIENTS_FILE)
    doctors = load_data(DOCTORS_FILE)

    # Verificar se paciente existe
    if not any(p["id"] == appointment.patient_id for p in patients):
        raise HTTPException(status_code=404, detail="Paciente não encontrado")

    # Verificar se médico existe
    if not any(d["id"] == appointment.doctor_id for d in doctors):
        raise HTTPException(status_code=404, detail="Médico não encontrado")

    appointment_dict = appointment.dict()
    appointment_dict["id"] = get_next_id(appointments)
    appointment_dict["created_at"] = datetime.now().isoformat()

    appointments.append(appointment_dict)
    save_data(APPOINTMENTS_FILE, appointments)

    return {"message": "Consulta agendada com sucesso", "appointment": appointment_dict}

@router.put("/appointments/{appointment_id}")
def update_appointment(appointment_id: int, appointment: Appointment):
    """Atualiza uma consulta"""
    appointments = load_data(APPOINTMENTS_FILE)

    index = next((i for i, a in enumerate(appointments) if a["id"] == appointment_id), None)
    if index is None:
        raise HTTPException(status_code=404, detail="Consulta não encontrada")

    appointment_dict = appointment.dict()
    appointment_dict["id"] = appointment_id
    appointment_dict["created_at"] = appointments[index].get("created_at")

    appointments[index] = appointment_dict
    save_data(APPOINTMENTS_FILE, appointments)

    return {"message": "Consulta atualizada com sucesso", "appointment": appointment_dict}

@router.delete("/appointments/{appointment_id}")
def delete_appointment(appointment_id: int):
    """Deleta uma consulta"""
    appointments = load_data(APPOINTMENTS_FILE)
    appointments = [a for a in appointments if a["id"] != appointment_id]
    save_data(APPOINTMENTS_FILE, appointments)

    return {"message": "Consulta deletada com sucesso"}

# ==================== DASHBOARD ====================

@router.get("/dashboard/")
def get_dashboard():
    """Retorna estatísticas do dashboard"""
    patients = load_data(PATIENTS_FILE)
    doctors = load_data(DOCTORS_FILE)
    appointments = load_data(APPOINTMENTS_FILE)

    total_patients = len(patients)
    total_doctors = len(doctors)
    total_appointments = len(appointments)

    scheduled = len([a for a in appointments if a["status"] == "agendada"])
    completed = len([a for a in appointments if a["status"] == "realizada"])
    cancelled = len([a for a in appointments if a["status"] == "cancelada"])

    return {
        "total_patients": total_patients,
        "total_doctors": total_doctors,
        "total_appointments": total_appointments,
        "appointments_scheduled": scheduled,
        "appointments_completed": completed,
        "appointments_cancelled": cancelled
    }

# ==================== ROOT ====================

@router.get("/")
def root():
    return {
        "message": "API CRM Médico Simples",
        "version": "1.0.0",
        "endpoints": {
            "patients": "/crm/patients/",
            "doctors": "/crm/doctors/",
            "appointments": "/crm/appointments/",
            "dashboard": "/crm/dashboard/"
        }
    }

app.include_router(router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
