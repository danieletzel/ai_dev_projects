// Configuração da API
const API_BASE_URL = 'http://localhost:8001/crm';

// Estado global
let currentEditingPatient = null;
let currentEditingDoctor = null;
let currentEditingAppointment = null;

// ==================== FUNÇÕES DE NAVEGAÇÃO ====================

function showTab(tabName) {
    // Remover classe active de todos os botões e conteúdos
    document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

    // Adicionar classe active ao botão e conteúdo selecionado
    event.target.classList.add('active');
    document.getElementById(`${tabName}-section`).classList.add('active');

    // Carregar dados da aba
    if (tabName === 'patients') {
        loadPatients();
    } else if (tabName === 'doctors') {
        loadDoctors();
    } else if (tabName === 'appointments') {
        loadAppointments();
    }
}

// ==================== DASHBOARD ====================

async function loadDashboard() {
    try {
        const response = await fetch(`${API_BASE_URL}/dashboard/`);
        const data = await response.json();

        document.getElementById('total-patients').textContent = data.total_patients;
        document.getElementById('total-doctors').textContent = data.total_doctors;
        document.getElementById('scheduled-appointments').textContent = data.appointments_scheduled;
        document.getElementById('completed-appointments').textContent = data.appointments_completed;
    } catch (error) {
        console.error('Erro ao carregar dashboard:', error);
    }
}

// ==================== PACIENTES ====================

async function loadPatients() {
    try {
        const response = await fetch(`${API_BASE_URL}/patients/`);
        const data = await response.json();
        const tbody = document.getElementById('patients-tbody');
        tbody.innerHTML = '';

        data.patients.forEach(patient => {
            const row = `
                <tr>
                    <td>${patient.id}</td>
                    <td>${patient.name}</td>
                    <td>${patient.cpf}</td>
                    <td>${formatDate(patient.birth_date)}</td>
                    <td>${patient.phone}</td>
                    <td>
                        <button class="btn btn-warning" onclick="editPatient(${patient.id})">Editar</button>
                        <button class="btn btn-danger" onclick="deletePatient(${patient.id})">Excluir</button>
                    </td>
                </tr>
            `;
            tbody.innerHTML += row;
        });
    } catch (error) {
        console.error('Erro ao carregar pacientes:', error);
        alert('Erro ao carregar pacientes');
    }
}

function showPatientForm() {
    document.getElementById('patient-form-container').style.display = 'block';
    document.getElementById('patient-form-title').textContent = 'Novo Paciente';
    document.getElementById('patient-form').reset();
    currentEditingPatient = null;
}

function cancelPatientForm() {
    document.getElementById('patient-form-container').style.display = 'none';
    document.getElementById('patient-form').reset();
    currentEditingPatient = null;
}

async function editPatient(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/patients/${id}`);
        const patient = await response.json();

        currentEditingPatient = id;
        document.getElementById('patient-form-title').textContent = 'Editar Paciente';
        document.getElementById('patient-id').value = patient.id;
        document.getElementById('patient-name').value = patient.name;
        document.getElementById('patient-cpf').value = patient.cpf;
        document.getElementById('patient-birth').value = patient.birth_date;
        document.getElementById('patient-phone').value = patient.phone;
        document.getElementById('patient-email').value = patient.email || '';
        document.getElementById('patient-address').value = patient.address || '';
        document.getElementById('patient-history').value = patient.medical_history || '';
        document.getElementById('patient-allergies').value = patient.allergies || '';

        document.getElementById('patient-form-container').style.display = 'block';
    } catch (error) {
        console.error('Erro ao carregar paciente:', error);
        alert('Erro ao carregar paciente');
    }
}

async function deletePatient(id) {
    if (!confirm('Tem certeza que deseja excluir este paciente?')) return;

    try {
        const response = await fetch(`${API_BASE_URL}/patients/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('Paciente excluído com sucesso!');
            loadPatients();
            loadDashboard();
        } else {
            const error = await response.json();
            alert('Erro: ' + error.detail);
        }
    } catch (error) {
        console.error('Erro ao excluir paciente:', error);
        alert('Erro ao excluir paciente');
    }
}

document.getElementById('patient-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const patientData = {
        name: document.getElementById('patient-name').value,
        cpf: document.getElementById('patient-cpf').value,
        birth_date: document.getElementById('patient-birth').value,
        phone: document.getElementById('patient-phone').value,
        email: document.getElementById('patient-email').value || null,
        address: document.getElementById('patient-address').value || null,
        medical_history: document.getElementById('patient-history').value || null,
        allergies: document.getElementById('patient-allergies').value || null
    };

    try {
        let response;
        if (currentEditingPatient) {
            response = await fetch(`${API_BASE_URL}/patients/${currentEditingPatient}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(patientData)
            });
        } else {
            response = await fetch(`${API_BASE_URL}/patients/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(patientData)
            });
        }

        if (response.ok) {
            alert(currentEditingPatient ? 'Paciente atualizado com sucesso!' : 'Paciente criado com sucesso!');
            cancelPatientForm();
            loadPatients();
            loadDashboard();
        } else {
            const error = await response.json();
            alert('Erro: ' + error.detail);
        }
    } catch (error) {
        console.error('Erro ao salvar paciente:', error);
        alert('Erro ao salvar paciente');
    }
});

// ==================== MÉDICOS ====================

async function loadDoctors() {
    try {
        const response = await fetch(`${API_BASE_URL}/doctors/`);
        const data = await response.json();
        const tbody = document.getElementById('doctors-tbody');
        tbody.innerHTML = '';

        data.doctors.forEach(doctor => {
            const row = `
                <tr>
                    <td>${doctor.id}</td>
                    <td>${doctor.name}</td>
                    <td>${doctor.crm}</td>
                    <td>${doctor.specialty}</td>
                    <td>${doctor.phone}</td>
                    <td>
                        <button class="btn btn-warning" onclick="editDoctor(${doctor.id})">Editar</button>
                        <button class="btn btn-danger" onclick="deleteDoctor(${doctor.id})">Excluir</button>
                    </td>
                </tr>
            `;
            tbody.innerHTML += row;
        });
    } catch (error) {
        console.error('Erro ao carregar médicos:', error);
        alert('Erro ao carregar médicos');
    }
}

function showDoctorForm() {
    document.getElementById('doctor-form-container').style.display = 'block';
    document.getElementById('doctor-form-title').textContent = 'Novo Médico';
    document.getElementById('doctor-form').reset();
    currentEditingDoctor = null;
}

function cancelDoctorForm() {
    document.getElementById('doctor-form-container').style.display = 'none';
    document.getElementById('doctor-form').reset();
    currentEditingDoctor = null;
}

async function editDoctor(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/doctors/${id}`);
        const doctor = await response.json();

        currentEditingDoctor = id;
        document.getElementById('doctor-form-title').textContent = 'Editar Médico';
        document.getElementById('doctor-id').value = doctor.id;
        document.getElementById('doctor-name').value = doctor.name;
        document.getElementById('doctor-crm').value = doctor.crm;
        document.getElementById('doctor-specialty').value = doctor.specialty;
        document.getElementById('doctor-phone').value = doctor.phone;
        document.getElementById('doctor-email').value = doctor.email || '';

        document.getElementById('doctor-form-container').style.display = 'block';
    } catch (error) {
        console.error('Erro ao carregar médico:', error);
        alert('Erro ao carregar médico');
    }
}

async function deleteDoctor(id) {
    if (!confirm('Tem certeza que deseja excluir este médico?')) return;

    try {
        const response = await fetch(`${API_BASE_URL}/doctors/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('Médico excluído com sucesso!');
            loadDoctors();
            loadDashboard();
        } else {
            const error = await response.json();
            alert('Erro: ' + error.detail);
        }
    } catch (error) {
        console.error('Erro ao excluir médico:', error);
        alert('Erro ao excluir médico');
    }
}

document.getElementById('doctor-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const doctorData = {
        name: document.getElementById('doctor-name').value,
        crm: document.getElementById('doctor-crm').value,
        specialty: document.getElementById('doctor-specialty').value,
        phone: document.getElementById('doctor-phone').value,
        email: document.getElementById('doctor-email').value || null
    };

    try {
        let response;
        if (currentEditingDoctor) {
            response = await fetch(`${API_BASE_URL}/doctors/${currentEditingDoctor}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(doctorData)
            });
        } else {
            response = await fetch(`${API_BASE_URL}/doctors/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(doctorData)
            });
        }

        if (response.ok) {
            alert(currentEditingDoctor ? 'Médico atualizado com sucesso!' : 'Médico criado com sucesso!');
            cancelDoctorForm();
            loadDoctors();
            loadDashboard();
        } else {
            const error = await response.json();
            alert('Erro: ' + error.detail);
        }
    } catch (error) {
        console.error('Erro ao salvar médico:', error);
        alert('Erro ao salvar médico');
    }
});

// ==================== CONSULTAS ====================

async function loadAppointments() {
    try {
        const response = await fetch(`${API_BASE_URL}/appointments/`);
        const data = await response.json();
        const tbody = document.getElementById('appointments-tbody');
        tbody.innerHTML = '';

        data.appointments.forEach(appointment => {
            const statusClass = `status-${appointment.status}`;
            const row = `
                <tr>
                    <td>${appointment.id}</td>
                    <td>${appointment.patient_name}</td>
                    <td>${appointment.doctor_name} (${appointment.doctor_specialty})</td>
                    <td>${formatDate(appointment.appointment_date)}</td>
                    <td>${appointment.appointment_time}</td>
                    <td>${appointment.reason}</td>
                    <td><span class="status-badge ${statusClass}">${appointment.status}</span></td>
                    <td>
                        <button class="btn btn-warning" onclick="editAppointment(${appointment.id})">Editar</button>
                        <button class="btn btn-danger" onclick="deleteAppointment(${appointment.id})">Excluir</button>
                    </td>
                </tr>
            `;
            tbody.innerHTML += row;
        });
    } catch (error) {
        console.error('Erro ao carregar consultas:', error);
        alert('Erro ao carregar consultas');
    }
}

async function showAppointmentForm() {
    document.getElementById('appointment-form-container').style.display = 'block';
    document.getElementById('appointment-form-title').textContent = 'Nova Consulta';
    document.getElementById('appointment-form').reset();
    currentEditingAppointment = null;

    // Carregar pacientes e médicos nos selects
    await loadPatientsSelect();
    await loadDoctorsSelect();
}

function cancelAppointmentForm() {
    document.getElementById('appointment-form-container').style.display = 'none';
    document.getElementById('appointment-form').reset();
    currentEditingAppointment = null;
}

async function loadPatientsSelect() {
    try {
        const response = await fetch(`${API_BASE_URL}/patients/`);
        const data = await response.json();
        const select = document.getElementById('appointment-patient');
        select.innerHTML = '<option value="">Selecione um paciente</option>';

        data.patients.forEach(patient => {
            const option = document.createElement('option');
            option.value = patient.id;
            option.textContent = `${patient.name} (CPF: ${patient.cpf})`;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Erro ao carregar pacientes:', error);
    }
}

async function loadDoctorsSelect() {
    try {
        const response = await fetch(`${API_BASE_URL}/doctors/`);
        const data = await response.json();
        const select = document.getElementById('appointment-doctor');
        select.innerHTML = '<option value="">Selecione um médico</option>';

        data.doctors.forEach(doctor => {
            const option = document.createElement('option');
            option.value = doctor.id;
            option.textContent = `${doctor.name} - ${doctor.specialty}`;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Erro ao carregar médicos:', error);
    }
}

async function editAppointment(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/appointments/${id}`);
        const appointment = await response.json();

        await loadPatientsSelect();
        await loadDoctorsSelect();

        currentEditingAppointment = id;
        document.getElementById('appointment-form-title').textContent = 'Editar Consulta';
        document.getElementById('appointment-id').value = appointment.id;
        document.getElementById('appointment-patient').value = appointment.patient_id;
        document.getElementById('appointment-doctor').value = appointment.doctor_id;
        document.getElementById('appointment-date').value = appointment.appointment_date;
        document.getElementById('appointment-time').value = appointment.appointment_time;
        document.getElementById('appointment-reason').value = appointment.reason;
        document.getElementById('appointment-notes').value = appointment.notes || '';
        document.getElementById('appointment-status').value = appointment.status;

        document.getElementById('appointment-form-container').style.display = 'block';
    } catch (error) {
        console.error('Erro ao carregar consulta:', error);
        alert('Erro ao carregar consulta');
    }
}

async function deleteAppointment(id) {
    if (!confirm('Tem certeza que deseja excluir esta consulta?')) return;

    try {
        const response = await fetch(`${API_BASE_URL}/appointments/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('Consulta excluída com sucesso!');
            loadAppointments();
            loadDashboard();
        } else {
            const error = await response.json();
            alert('Erro: ' + error.detail);
        }
    } catch (error) {
        console.error('Erro ao excluir consulta:', error);
        alert('Erro ao excluir consulta');
    }
}

document.getElementById('appointment-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const appointmentData = {
        patient_id: parseInt(document.getElementById('appointment-patient').value),
        doctor_id: parseInt(document.getElementById('appointment-doctor').value),
        appointment_date: document.getElementById('appointment-date').value,
        appointment_time: document.getElementById('appointment-time').value,
        reason: document.getElementById('appointment-reason').value,
        notes: document.getElementById('appointment-notes').value || null,
        status: document.getElementById('appointment-status').value
    };

    try {
        let response;
        if (currentEditingAppointment) {
            response = await fetch(`${API_BASE_URL}/appointments/${currentEditingAppointment}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(appointmentData)
            });
        } else {
            response = await fetch(`${API_BASE_URL}/appointments/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(appointmentData)
            });
        }

        if (response.ok) {
            alert(currentEditingAppointment ? 'Consulta atualizada com sucesso!' : 'Consulta agendada com sucesso!');
            cancelAppointmentForm();
            loadAppointments();
            loadDashboard();
        } else {
            const error = await response.json();
            alert('Erro: ' + error.detail);
        }
    } catch (error) {
        console.error('Erro ao salvar consulta:', error);
        alert('Erro ao salvar consulta');
    }
});

// ==================== FUNÇÕES AUXILIARES ====================

function formatDate(dateString) {
    if (!dateString) return '';
    const [year, month, day] = dateString.split('-');
    return `${day}/${month}/${year}`;
}

// ==================== INICIALIZAÇÃO ====================

document.addEventListener('DOMContentLoaded', () => {
    loadDashboard();
    loadPatients();
});
