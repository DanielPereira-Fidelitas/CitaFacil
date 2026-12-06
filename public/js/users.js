document.addEventListener('DOMContentLoaded', () => {
    console.log('users.js loaded!');

    loadUsers();

    const btnNuevoUsuario = document.getElementById('btnNuevoUsuario');
    const modal = document.getElementById('userModal');
    const closeModal = document.getElementById('closeModal');
    const userForm = document.getElementById('userForm');
    const modalTitle = document.getElementById('modalTitle');
    const passwordHelp = document.getElementById('passwordHelp');
    const userPassword = document.getElementById('userPassword');

    btnNuevoUsuario.addEventListener('click', () => {
        modalTitle.textContent = 'Nuevo Usuario';
        userForm.reset();
        document.getElementById('userId').value = "";
        userPassword.required = true;
        passwordHelp.style.display = 'none';
        modal.classList.add('active');
    });

    closeModal.addEventListener('click', () => {
        modal.classList.remove('active');
    });

    userForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const id = document.getElementById('userId').value;
        const name = document.getElementById('userName').value;
        const email = document.getElementById('userEmail').value;
        const password = userPassword.value;

        const data = {name, email, password};

        const url = id ? `${BASE_URL}/user/apiUpdate/${id}` : `${BASE_URL}/user/apiStore`;

        const btnSave = document.getElementById('btnSave');
        const originalText = btnSave.textContent;
        btnSave.textContent = 'Guardando...';
        btnSave.disabled = true;

        try {

            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            const result =  await response.json();

            if(result.success) {
                modal.classList.remove('active');
                Swal.fire('Exito', result.message, 'success');
                loadUsers();
            } else {
                Swal.fire('Error', result.message, 'error');
            }

        } catch (error) {
            Swal.fire('Error', 'Ocurrio un error en la solicitud', 'error');
        } finally {
            btnSave.textContent = originalText;
            btnSave.disabled = false;
        }

    });
});

async function loadUsers() {
    const loader = document.getElementById('tableLoader');
    const table = document.getElementById('usersTable');
    const tbody = document.getElementById('usersTbody');

    loader.classList.remove('hidden');
    table.classList.add('hidden');
    tbody.innerHTML = '';

    try {

        const response = await fetch(`${BASE_URL}/user/apiList`);
        const users = await response.json();

        if(users.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No hay usuarios registrados</td></tr>';
        } else {
            users.forEach(user => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${user.id}</td>
                    <td>${user.name}</td>
                    <td>${user.email}</td>
                    <td>${user.created_at}</td>
                    <td class="actions">
                        <button class="btn btn-info btn-sm" onclick="editUser(${user.id})">Editar</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteUser(${user.id})">Eliminar</button>
                    </td>
                `;

                tbody.appendChild(tr);
            });
        }

    } catch(error) {
        Swal.fire('Error', 'No se lograron cargar los usuarios', 'error');
    } finally {
        loader.classList.add('hidden');
        table.classList.remove('hidden');
    }


}


async function editUser(id) {
    try {
        const response = await fetch(`${BASE_URL}/user/apiShow/${id}`);
        const result = await response.json();

        if (result.success) {
            const user = result.data;
            document.getElementById('userId').value = user.id;
            document.getElementById('userName').value = user.name;
            document.getElementById('userEmail').value = user.email;
            
            const userPassword = document.getElementById('userPassword');
            userPassword.value = '';
            userPassword.required = false;
            document.getElementById('passwordHelp').style.display = 'block';

            document.getElementById('modalTitle').textContent = 'Editar Usuario';
            document.getElementById('userModal').classList.add('active');
        } else {
            Swal.fire('Error', result.message, 'error');
        }
    } catch (error) {
        Swal.fire('Error', 'No se pudo cargar el usuario', 'error');
    }
}


function deleteUser(id) {
    Swal.fire({
        title: '¿Estás seguro?',
        text: "¡No podrás revertir esto!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ef4444',
        cancelButtonColor: '#64748b',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
    }).then(async (result) => {
        if (result.isConfirmed) {
            try {
                const response = await fetch(`${BASE_URL}/user/apiDelete/${id}`, {
                    method: 'POST'
                });
                const resData = await response.json();

                if (resData.success) {
                    Swal.fire('¡Eliminado!', resData.message, 'success');
                    loadUsers();
                } else {
                    Swal.fire('Error', resData.message, 'error');
                }
            } catch (error) {
                Swal.fire('Error', 'Ocurrió un error al eliminar', 'error');
            }
        }
    });
}

