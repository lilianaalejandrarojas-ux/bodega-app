// INICIALIZACIÓN Y CARGA DE DATOS
let datos = {
    ingresos: [],
    egresos: [],
    requerimientos: [],
    proveedores: [],
    productos: [],
    ubicaciones: {
        'Jardín': ['Jardín Principal'],
        'Departamento': ['Departamento Principal'],
        'Otro': []
    }
};

// Obtener fecha actual
document.getElementById('fechaIngreso').valueAsDate = new Date();
document.getElementById('fechaEgreso').valueAsDate = new Date();
document.getElementById('fechaReq').valueAsDate = new Date();

// Cargar datos del localStorage
function cargarDatos() {
    const datosGuardados = localStorage.getItem('inventarioBodega');
    if (datosGuardados) {
        datos = JSON.parse(datosGuardados);
        
        // Migrar si ubicaciones es un array en lugar de objeto
        if (Array.isArray(datos.ubicaciones)) {
            const ubicacionesAntiguas = datos.ubicaciones;
            datos.ubicaciones = {};
            ubicacionesAntiguas.forEach((ubicacion, index) => {
                datos.ubicaciones[ubicacion] = [];
            });
            guardarDatos();
        }
    }
    actualizarTodo();
}

// Guardar datos automáticamente
function guardarDatos() {
    localStorage.setItem('inventarioBodega', JSON.stringify(datos));
}

// Cuando el usuario cierra la ventana, guardar
window.addEventListener('beforeunload', guardarDatos);

// FUNCIONES DE SECCIONES
function showSection(seccion) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById(seccion).classList.add('active');
    
    // Actualizar específicamente la sección de configuración cuando se navega a ella
    if (seccion === 'configuracion') {
        // Forzar actualización completa de la configuración
        setTimeout(() => {
            actualizarConfiguracion();
        }, 50);
    } else {
        actualizarSelects();
    }
}

// AGREGAR INGRESO
function agregarIngreso() {
    const fecha = document.getElementById('fechaIngreso').value;
    const producto = document.getElementById('productoIngreso').value;
    const cantidad = parseInt(document.getElementById('cantidadIngreso').value);
    const proveedor = document.getElementById('proveedorIngreso').value;
    const documento = document.getElementById('numeroDocIngreso').value;
    const notas = document.getElementById('notasIngreso').value;

    if (!fecha || !producto || !cantidad || !proveedor) {
        alert('Complete todos los campos requeridos');
        return;
    }

    datos.ingresos.push({ fecha, producto, cantidad, proveedor, documento, notas, id: Date.now() });
    actualizarStock(producto, cantidad);
    guardarDatos();
    limpiarFormulario('ingreso');
    actualizarTodo();
}

// AGREGAR EGRESO
function agregarEgreso() {
    const fecha = document.getElementById('fechaEgreso').value;
    const producto = document.getElementById('productoEgreso').value;
    const cantidad = parseInt(document.getElementById('cantidadEgreso').value);
    const destino = document.getElementById('destinoEgreso').value;
    const responsable = document.getElementById('responsableEgreso').value;
    const notas = document.getElementById('notasEgreso').value;

    if (!fecha || !producto || !cantidad || !destino) {
        alert('Complete todos los campos requeridos');
        return;
    }

    datos.egresos.push({ fecha, producto, cantidad, destino, responsable, notas, id: Date.now() });
    actualizarStock(producto, -cantidad);
    guardarDatos();
    limpiarFormulario('egreso');
    actualizarTodo();
}

// AGREGAR REQUERIMIENTO
function agregarRequerimiento() {
    const fecha = document.getElementById('fechaReq').value;
    const lugar = document.getElementById('lugarReq').value;
    const producto = document.getElementById('productoReq').value;
    const cantidad = parseInt(document.getElementById('cantidadReq').value);
    const contacto = document.getElementById('contactoReq').value;

    if (!fecha || !lugar || !producto || !cantidad) {
        alert('Complete todos los campos requeridos');
        return;
    }

    datos.requerimientos.push({ fecha, lugar, producto, cantidad, contacto, estado: 'Pendiente', id: Date.now() });
    guardarDatos();
    document.getElementById('fechaReq').valueAsDate = new Date();
    document.getElementById('lugarReq').value = '';
    document.getElementById('productoReq').value = '';
    document.getElementById('cantidadReq').value = '';
    document.getElementById('contactoReq').value = '';
    actualizarTodo();
}

// AGREGAR PROVEEDOR
function agregarProveedor() {
    const nombre = document.getElementById('nombreProveedor').value;
    const contacto = document.getElementById('contactoProveedor').value;

    if (!nombre) {
        alert('Ingrese nombre del proveedor');
        return;
    }

    datos.proveedores.push({ nombre, contacto, id: Date.now() });
    guardarDatos();
    document.getElementById('nombreProveedor').value = '';
    document.getElementById('contactoProveedor').value = '';
    actualizarTodo();
}

// AGREGAR PRODUCTO
function agregarProducto() {
    const nombre = document.getElementById('nombreProducto').value;
    const codigo = document.getElementById('codigoProducto').value;
    const categoria = document.getElementById('categoriaProducto').value;
    const stockMin = parseInt(document.getElementById('stockMinimo').value) || 0;
    const precio = parseFloat(document.getElementById('precioProducto').value) || 0;

    if (!nombre) {
        alert('Ingrese nombre del producto');
        return;
    }

    datos.productos.push({ nombre, codigo, categoria, stock: 0, stockMinimo: stockMin, precio, id: Date.now() });
    guardarDatos();
    document.getElementById('nombreProducto').value = '';
    document.getElementById('codigoProducto').value = '';
    document.getElementById('categoriaProducto').value = '';
    document.getElementById('stockMinimo').value = '';
    document.getElementById('precioProducto').value = '';
    actualizarTodo();
}

// ACTUALIZAR STOCK
function actualizarStock(productName, cantidad) {
    const producto = datos.productos.find(p => p.nombre === productName);
    if (producto) {
        producto.stock += cantidad;
        if (producto.stock < 0) producto.stock = 0;
    }
}

// LIMPIAR FORMULARIO
function limpiarFormulario(tipo) {
    if (tipo === 'ingreso') {
        document.getElementById('productoIngreso').value = '';
        document.getElementById('cantidadIngreso').value = '';
        document.getElementById('proveedorIngreso').value = '';
        document.getElementById('numeroDocIngreso').value = '';
        document.getElementById('notasIngreso').value = '';
        document.getElementById('fechaIngreso').valueAsDate = new Date();
    } else if (tipo === 'egreso') {
        document.getElementById('productoEgreso').value = '';
        document.getElementById('cantidadEgreso').value = '';
        document.getElementById('destinoEgreso').value = '';
        document.getElementById('responsableEgreso').value = '';
        document.getElementById('notasEgreso').value = '';
        document.getElementById('fechaEgreso').valueAsDate = new Date();
    }
}

// ACTUALIZAR SELECTS
function actualizarSelects() {
    const selectsProducto = ['productoIngreso', 'productoEgreso', 'productoReq'];
    const selectsProveedor = ['proveedorIngreso'];
    const selectsUbicacion = ['destinoEgreso', 'lugarReq'];

    selectsProducto.forEach(id => {
        const select = document.getElementById(id);
        const valor = select.value;
        select.innerHTML = '<option>Seleccionar producto...</option>';
        datos.productos.forEach(p => {
            select.innerHTML += `<option value="${p.nombre}">${p.nombre} (Stock: ${p.stock})</option>`;
        });
        select.value = valor;
    });

    selectsProveedor.forEach(id => {
        const select = document.getElementById(id);
        const valor = select.value;
        select.innerHTML = '<option>Seleccionar proveedor...</option>';
        datos.proveedores.forEach(p => {
            select.innerHTML += `<option value="${p.nombre}">${p.nombre}</option>`;
        });
        select.value = valor;
    });

    selectsUbicacion.forEach(id => {
        const select = document.getElementById(id);
        const valor = select.value;
        select.innerHTML = '<option>Seleccionar ' + (id === 'destinoEgreso' ? 'destino' : 'lugar') + '...</option>';
        Object.keys(datos.ubicaciones).forEach(cat => {
            datos.ubicaciones[cat].forEach(u => {
                select.innerHTML += `<option value="${u}">${u}</option>`;
            });
        });
        select.value = valor;
    });
}

// ACTUALIZAR TABLAS
function actualizarTablas() {
    // Ingresos
    document.getElementById('tablaIngresos').innerHTML = datos.ingresos.map(ing => `
        <tr>
            <td>${ing.fecha}</td>
            <td>${ing.producto}</td>
            <td>${ing.cantidad}</td>
            <td>${ing.proveedor}</td>
            <td>
                <button onclick="editarIngreso(${ing.id})" style="width:70px; padding:5px;">Editar</button>
                <button onclick="eliminarIngreso(${ing.id})" class="danger" style="width:70px; padding:5px;">Eliminar</button>
            </td>
        </tr>
    `).join('');

    // Egresos
    document.getElementById('tablaEgresos').innerHTML = datos.egresos.map(egr => `
        <tr>
            <td>${egr.fecha}</td>
            <td>${egr.producto}</td>
            <td>${egr.cantidad}</td>
            <td>${egr.destino}</td>
            <td>${egr.responsable}</td>
            <td>
                <button onclick="editarEgreso(${egr.id})" style="width:70px; padding:5px;">Editar</button>
                <button onclick="eliminarEgreso(${egr.id})" class="danger" style="width:70px; padding:5px;">Eliminar</button>
            </td>
        </tr>
    `).join('');

    // Movimientos
    const movimientos = [];
    datos.ingresos.forEach(ing => movimientos.push({ ...ing, tipo: 'INGRESO' }));
    datos.egresos.forEach(egr => movimientos.push({ ...egr, tipo: 'EGRESO' }));
    movimientos.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    document.getElementById('tablaMovimientos').innerHTML = movimientos.map(mov => `
        <tr>
            <td>${mov.fecha}</td>
            <td>${mov.tipo}</td>
            <td>${mov.producto}</td>
            <td>${mov.cantidad}</td>
            <td>${mov.proveedor || mov.destino}</td>
            <td>
                <button onclick="eliminarMovimiento('${mov.tipo}', ${mov.id})" class="danger" style="width:70px; padding:5px;">Eliminar</button>
            </td>
        </tr>
    `).join('');

    // Requerimientos
    document.getElementById('tablaRequerimientos').innerHTML = datos.requerimientos.map(req => `
        <tr>
            <td>${req.fecha}</td>
            <td>${req.lugar}</td>
            <td>${req.producto}</td>
            <td>${req.cantidad}</td>
            <td>${req.contacto}</td>
            <td>${req.estado}</td>
            <td>
                <button onclick="cambiarEstado(${req.id})" style="width:80px; padding:5px;">Entregar</button>
                <button onclick="eliminarRequerimiento(${req.id})" class="danger" style="width:70px; padding:5px;">Eliminar</button>
            </td>
        </tr>
    `).join('');

    // Proveedores
    document.getElementById('tablaProveedores').innerHTML = datos.proveedores.map(prov => `
        <tr>
            <td>${prov.nombre}</td>
            <td>${prov.contacto}</td>
            <td>
                <button onclick="eliminarProveedor(${prov.id})" class="danger" style="width:70px; padding:5px;">Eliminar</button>
            </td>
        </tr>
    `).join('');

    // Productos
    document.getElementById('tablaProductos').innerHTML = datos.productos.map(prod => {
        const alerta = prod.stock <= prod.stockMinimo ? 'style="background: #fff3cd; color: #856404;"' : '';
        return `
            <tr ${alerta}>
                <td>${prod.codigo}</td>
                <td>${prod.nombre}</td>
                <td>${prod.categoria}</td>
                <td>${prod.stock}</td>
                <td>${prod.stockMinimo}</td>
                <td>$${prod.precio.toFixed(2)}</td>
                <td>
                    <button onclick="editarProducto(${prod.id})" style="width:70px; padding:5px;">Editar</button>
                    <button onclick="eliminarProducto(${prod.id})" class="danger" style="width:70px; padding:5px;">Eliminar</button>
                </td>
            </tr>
        `;
    }).join('');

    // Últimos movimientos en dashboard
    const ultimos = movimientos.slice(0, 5);
    document.getElementById('ultimosMovimientos').innerHTML = ultimos.map(mov => `
        <tr>
            <td>${mov.fecha}</td>
            <td>${mov.tipo}</td>
            <td>${mov.producto}</td>
            <td>${mov.cantidad}</td>
        </tr>
    `).join('');
}

// DASHBOARD
function actualizarDashboard() {
    const totalIngresos = datos.ingresos.reduce((sum, ing) => sum + ing.cantidad, 0);
    const totalEgresos = datos.egresos.reduce((sum, egr) => sum + egr.cantidad, 0);
    const stockTotal = datos.productos.reduce((sum, prod) => sum + prod.stock, 0);
    const requeriPendientes = datos.requerimientos.filter(r => r.estado === 'Pendiente').length;

    document.getElementById('statsContainer').innerHTML = `
        <div class="stat-card" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
            <h3>Total Ingresos</h3>
            <p style="font-size: 28px;">${totalIngresos}</p>
        </div>
        <div class="stat-card" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
            <h3>Total Egresos</h3>
            <p style="font-size: 28px;">${totalEgresos}</p>
        </div>
        <div class="stat-card" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);">
            <h3>Stock Total</h3>
            <p style="font-size: 28px;">${stockTotal}</p>
        </div>
        <div class="stat-card" style="background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);">
            <h3>Requerimientos Pendientes</h3>
            <p style="font-size: 28px;">${requeriPendientes}</p>
        </div>
    `;
}

// CONFIGURACIÓN
function actualizarConfiguracion() {
    const totalRegistros = datos.productos.length + datos.ingresos.length + datos.egresos.length + datos.requerimientos.length + datos.proveedores.length;
    document.getElementById('ultimaActualizacion').textContent = new Date().toLocaleString();
    document.getElementById('totalRegistros').textContent = totalRegistros;
    actualizarUbicacionesUI();
}

// GESTIONAR UBICACIONES
function agregarUbicacionACategoria() {
    const categoria = document.getElementById('selectCategoriaUbicacion').value;
    const ubicacion = document.getElementById('nombreUbicacion').value.trim();

    if (!categoria || categoria === 'Seleccionar categoría...') {
        alert('Seleccione una categoría');
        return;
    }

    if (!ubicacion) {
        alert('Ingrese el nombre de la ubicación');
        return;
    }

    if (!datos.ubicaciones[categoria]) {
        alert('La categoría no existe');
        return;
    }

    if (datos.ubicaciones[categoria].includes(ubicacion)) {
        alert('Esta ubicación ya existe en la categoría');
        return;
    }

    datos.ubicaciones[categoria].push(ubicacion);
    document.getElementById('nombreUbicacion').value = '';
    guardarDatos();
    actualizarTodo();
}

function crearCategoria() {
    const nombre = document.getElementById('nuevaCategoria').value.trim();

    if (!nombre) {
        alert('Ingrese un nombre para la categoría');
        return;
    }

    if (datos.ubicaciones[nombre]) {
        alert('Esta categoría ya existe');
        return;
    }

    datos.ubicaciones[nombre] = [];
    document.getElementById('nuevaCategoria').value = '';
    guardarDatos();
    actualizarTodo();
}

function eliminarUbicacion(categoria, ubicacion) {
    if (confirm(`¿Desea eliminar "${ubicacion}" de la categoría "${categoria}"?`)) {
        datos.ubicaciones[categoria] = datos.ubicaciones[categoria].filter(u => u !== ubicacion);
        guardarDatos();
        actualizarTodo();
    }
}

function eliminarCategoria(categoria) {
    if (confirm(`¿Desea eliminar la categoría "${categoria}" y todas sus ubicaciones?`)) {
        delete datos.ubicaciones[categoria];
        guardarDatos();
        actualizarTodo();
    }
}

function actualizarUbicacionesUI() {
    const selectCat = document.getElementById('selectCategoriaUbicacion');
    if (selectCat) {
        const valorActual = selectCat.value;
        selectCat.innerHTML = '<option value="">Seleccionar categoría...</option>';
        Object.keys(datos.ubicaciones).forEach(cat => {
            selectCat.innerHTML += `<option value="${cat}">${cat}</option>`;
        });
        if (valorActual && datos.ubicaciones[valorActual]) {
            selectCat.value = valorActual;
        } else {
            selectCat.value = '';
        }
    }

    const container = document.getElementById('categoriasContainer');
    if (!container) return;

    container.innerHTML = Object.keys(datos.ubicaciones).map(categoria => `
        <div style="margin-bottom: 20px; padding: 15px; border: 2px solid #3498db; border-radius: 8px; background: #f8f9fa;">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px;">
                <h4 style="margin: 0; color: #2c3e50; font-size: 16px; font-weight: 600;">${categoria}</h4>
                <button onclick="eliminarCategoria('${categoria}')" class="danger" style="padding: 8px 12px; font-size: 12px; border-radius: 5px;">Eliminar</button>
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                ${datos.ubicaciones[categoria].length === 0 ? '<p style="color: #999; font-size: 12px; margin: 0;">Sin ubicaciones aún</p>' : datos.ubicaciones[categoria].map(u => `
                    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 8px 12px; border-radius: 20px; display: flex; align-items: center; gap: 8px; font-size: 13px;">
                        <span>${u}</span>
                        <button onclick="eliminarUbicacion('${categoria}', '${u}')" style="background: none; border: none; color: white; cursor: pointer; font-size: 16px; padding: 0; margin: 0; line-height: 1;">×</button>
                    </div>
                `).join('')}
            </div>
        </div>
    `).join('');
}

// ELIMINAR FUNCIONES
function eliminarIngreso(id) {
    const ing = datos.ingresos.find(i => i.id === id);
    if (ing && confirm('¿Desea eliminar este ingreso?')) {
        actualizarStock(ing.producto, -ing.cantidad);
        datos.ingresos = datos.ingresos.filter(i => i.id !== id);
        guardarDatos();
        actualizarTodo();
    }
}

function eliminarEgreso(id) {
    const egr = datos.egresos.find(e => e.id === id);
    if (egr && confirm('¿Desea eliminar este egreso?')) {
        actualizarStock(egr.producto, egr.cantidad);
        datos.egresos = datos.egresos.filter(e => e.id !== id);
        guardarDatos();
        actualizarTodo();
    }
}

function eliminarRequerimiento(id) {
    if (confirm('¿Desea eliminar este requerimiento?')) {
        datos.requerimientos = datos.requerimientos.filter(r => r.id !== id);
        guardarDatos();
        actualizarTodo();
    }
}

function eliminarProveedor(id) {
    if (confirm('¿Desea eliminar este proveedor?')) {
        datos.proveedores = datos.proveedores.filter(p => p.id !== id);
        guardarDatos();
        actualizarTodo();
    }
}

function eliminarProducto(id) {
    if (confirm('¿Desea eliminar este producto?')) {
        datos.productos = datos.productos.filter(p => p.id !== id);
        guardarDatos();
        actualizarTodo();
    }
}

function eliminarMovimiento(tipo, id) {
    if (confirm('¿Desea eliminar este movimiento?')) {
        if (tipo === 'INGRESO') {
            eliminarIngreso(id);
        } else {
            eliminarEgreso(id);
        }
    }
}

function cambiarEstado(id) {
    const req = datos.requerimientos.find(r => r.id === id);
    if (req) {
        req.estado = 'Entregado';
        guardarDatos();
        actualizarTodo();
    }
}

// EDITAR FUNCIONES
function editarProducto(id) {
    const prod = datos.productos.find(p => p.id === id);
    if (prod) {
        document.getElementById('modalTitulo').textContent = 'Editar Producto';
        document.getElementById('modalCuerpo').innerHTML = `
            <input type="hidden" id="editId" value="${id}">
            <input type="text" id="editNombre" value="${prod.nombre}" placeholder="Nombre">
            <input type="text" id="editCodigo" value="${prod.codigo}" placeholder="Código">
            <input type="text" id="editCategoria" value="${prod.categoria}" placeholder="Categoría">
            <input type="number" id="editStock" value="${prod.stock}" placeholder="Stock">
            <input type="number" id="editStockMin" value="${prod.stockMinimo}" placeholder="Stock Mínimo">
            <input type="number" id="editPrecio" value="${prod.precio}" placeholder="Precio">
        `;
        document.getElementById('modalEditar').classList.add('active');
    }
}

function guardarEdicion() {
    const editId = parseInt(document.getElementById('editId').value);
    const prod = datos.productos.find(p => p.id === editId);
    if (prod) {
        prod.nombre = document.getElementById('editNombre').value;
        prod.codigo = document.getElementById('editCodigo').value;
        prod.categoria = document.getElementById('editCategoria').value;
        prod.stock = parseInt(document.getElementById('editStock').value);
        prod.stockMinimo = parseInt(document.getElementById('editStockMin').value);
        prod.precio = parseFloat(document.getElementById('editPrecio').value);
        guardarDatos();
        actualizarTodo();
        cerrarModal();
    }
}

function cerrarModal() {
    document.getElementById('modalEditar').classList.remove('active');
}

// ACTUALIZAR TODO
function actualizarTodo() {
    actualizarSelects();
    actualizarTablas();
    actualizarDashboard();
    actualizarConfiguracion();
}

// EXPORTAR A EXCEL Y WORD
function exportarDatos() {
    const formato = prompt('¿Descargar en qué formato?\n1. TXT (compatible con Excel)\n2. HTML (para Word)\nIngrese 1 o 2:');
    if (formato === '1') descargarExcel();
    else if (formato === '2') descargarWord();
}

function descargarExcel() {
    let contenido = 'CONTROL DE INVENTARIO - BODEGA\n';
    contenido += new Date().toLocaleDateString() + '\n\n';

    contenido += 'PRODUCTOS\n';
    contenido += 'Código\tNombre\tCategoría\tStock\tStock Mínimo\tPrecio\n';
    datos.productos.forEach(p => {
        contenido += `${p.codigo}\t${p.nombre}\t${p.categoria}\t${p.stock}\t${p.stockMinimo}\t${p.precio}\n`;
    });

    contenido += '\n\nINGRESOS\n';
    contenido += 'Fecha\tProducto\tCantidad\tProveedor\tDocumento\tNotas\n';
    datos.ingresos.forEach(ing => {
        contenido += `${ing.fecha}\t${ing.producto}\t${ing.cantidad}\t${ing.proveedor}\t${ing.documento}\t${ing.notas}\n`;
    });

    contenido += '\n\nEGRESOS\n';
    contenido += 'Fecha\tProducto\tCantidad\tDestino\tResponsable\tNotas\n';
    datos.egresos.forEach(egr => {
        contenido += `${egr.fecha}\t${egr.producto}\t${egr.cantidad}\t${egr.destino}\t${egr.responsable}\t${egr.notas}\n`;
    });

    contenido += '\n\nREQUERIMIENTOS PENDIENTES\n';
    contenido += 'Fecha\tLugar\tProducto\tCantidad\tContacto\tEstado\n';
    datos.requerimientos.forEach(req => {
        contenido += `${req.fecha}\t${req.lugar}\t${req.producto}\t${req.cantidad}\t${req.contacto}\t${req.estado}\n`;
    });

    contenido += '\n\nPROVEEDORES\n';
    contenido += 'Nombre\tContacto\n';
    datos.proveedores.forEach(prov => {
        contenido += `${prov.nombre}\t${prov.contacto}\n`;
    });

    contenido += '\n\nUBICACIONES\n';
    Object.keys(datos.ubicaciones).forEach(categoria => {
        contenido += `${categoria}\t${datos.ubicaciones[categoria].join('|')}\n`;
    });

    descargarArchivo(contenido, 'Inventario_Bodega.txt', 'text/plain');
}

function descargarWord() {
    let html = `
        <html>
        <head>
            <meta charset="UTF-8">
            <title>Control de Inventario</title>
        </head>
        <body>
            <h1>CONTROL DE INVENTARIO - BODEGA</h1>
            <p>Fecha: ${new Date().toLocaleDateString()}</p>
            
            <h2>PRODUCTOS</h2>
            <table border="1">
                <tr>
                    <th>Código</th>
                    <th>Nombre</th>
                    <th>Categoría</th>
                    <th>Stock</th>
                    <th>Stock Mínimo</th>
                    <th>Precio</th>
                </tr>
                ${datos.productos.map(p => `
                    <tr>
                        <td>${p.codigo}</td>
                        <td>${p.nombre}</td>
                        <td>${p.categoria}</td>
                        <td>${p.stock}</td>
                        <td>${p.stockMinimo}</td>
                        <td>$${p.precio}</td>
                    </tr>
                `).join('')}
            </table>
            
            <h2>INGRESOS</h2>
            <table border="1">
                <tr>
                    <th>Fecha</th>
                    <th>Producto</th>
                    <th>Cantidad</th>
                    <th>Proveedor</th>
                    <th>Documento</th>
                </tr>
                ${datos.ingresos.map(ing => `
                    <tr>
                        <td>${ing.fecha}</td>
                        <td>${ing.producto}</td>
                        <td>${ing.cantidad}</td>
                        <td>${ing.proveedor}</td>
                        <td>${ing.documento}</td>
                    </tr>
                `).join('')}
            </table>
            
            <h2>EGRESOS</h2>
            <table border="1">
                <tr>
                    <th>Fecha</th>
                    <th>Producto</th>
                    <th>Cantidad</th>
                    <th>Destino</th>
                    <th>Responsable</th>
                </tr>
                ${datos.egresos.map(egr => `
                    <tr>
                        <td>${egr.fecha}</td>
                        <td>${egr.producto}</td>
                        <td>${egr.cantidad}</td>
                        <td>${egr.destino}</td>
                        <td>${egr.responsable}</td>
                    </tr>
                `).join('')}
            </table>
            
            <h2>REQUERIMIENTOS PENDIENTES</h2>
            <table border="1">
                <tr>
                    <th>Fecha</th>
                    <th>Lugar</th>
                    <th>Producto</th>
                    <th>Cantidad</th>
                    <th>Contacto</th>
                    <th>Estado</th>
                </tr>
                ${datos.requerimientos.map(req => `
                    <tr>
                        <td>${req.fecha}</td>
                        <td>${req.lugar}</td>
                        <td>${req.producto}</td>
                        <td>${req.cantidad}</td>
                        <td>${req.contacto}</td>
                        <td>${req.estado}</td>
                    </tr>
                `).join('')}
            </table>
            
            <h2>PROVEEDORES</h2>
            <table border="1">
                <tr>
                    <th>Nombre</th>
                    <th>Contacto</th>
                </tr>
                ${datos.proveedores.map(prov => `
                    <tr>
                        <td>${prov.nombre}</td>
                        <td>${prov.contacto}</td>
                    </tr>
                `).join('')}
            </table>
            
            <h2>UBICACIONES</h2>
            <table border="1">
                <tr>
                    <th>Categoria</th>
                    <th>Ubicaciones</th>
                </tr>
                ${Object.keys(datos.ubicaciones).map(cat => `
                    <tr>
                        <td>${cat}</td>
                        <td>${datos.ubicaciones[cat].join(', ')}</td>
                    </tr>
                `).join('')}
            </table>
        </body>
        </html>
    `;
    descargarArchivo(html, 'Inventario_Bodega.html', 'text/html');
}

function descargarArchivo(contenido, nombre, tipo) {
    const blob = new Blob([contenido], { type: tipo });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nombre;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
}

// DESCARGAR SECCIONES INDIVIDUALES
function descargarIngresos(formato) {
    if (formato === 'txt') {
        let contenido = 'INGRESOS\n';
        contenido += new Date().toLocaleDateString() + '\n\n';
        contenido += 'Fecha\tProducto\tCantidad\tProveedor\tDocumento\tNotas\n';
        datos.ingresos.forEach(ing => {
            contenido += `${ing.fecha}\t${ing.producto}\t${ing.cantidad}\t${ing.proveedor}\t${ing.documento}\t${ing.notas}\n`;
        });
        descargarArchivo(contenido, 'Ingresos.txt', 'text/plain');
    } else {
        let html = `<html><head><meta charset="UTF-8"><title>Ingresos</title></head><body>
            <h1>INGRESOS</h1>
            <p>Fecha: ${new Date().toLocaleDateString()}</p>
            <table border="1" style="border-collapse: collapse; width: 100%;">
                <tr><th>Fecha</th><th>Producto</th><th>Cantidad</th><th>Proveedor</th><th>Documento</th><th>Notas</th></tr>
                ${datos.ingresos.map(ing => `<tr><td>${ing.fecha}</td><td>${ing.producto}</td><td>${ing.cantidad}</td><td>${ing.proveedor}</td><td>${ing.documento}</td><td>${ing.notas}</td></tr>`).join('')}
            </table></body></html>`;
        descargarArchivo(html, 'Ingresos.html', 'text/html');
    }
}

function descargarEgresos(formato) {
    if (formato === 'txt') {
        let contenido = 'EGRESOS\n';
        contenido += new Date().toLocaleDateString() + '\n\n';
        contenido += 'Fecha\tProducto\tCantidad\tDestino\tResponsable\tNotas\n';
        datos.egresos.forEach(egr => {
            contenido += `${egr.fecha}\t${egr.producto}\t${egr.cantidad}\t${egr.destino}\t${egr.responsable}\t${egr.notas}\n`;
        });
        descargarArchivo(contenido, 'Egresos.txt', 'text/plain');
    } else {
        let html = `<html><head><meta charset="UTF-8"><title>Egresos</title></head><body>
            <h1>EGRESOS</h1>
            <p>Fecha: ${new Date().toLocaleDateString()}</p>
            <table border="1" style="border-collapse: collapse; width: 100%;">
                <tr><th>Fecha</th><th>Producto</th><th>Cantidad</th><th>Destino</th><th>Responsable</th><th>Notas</th></tr>
                ${datos.egresos.map(egr => `<tr><td>${egr.fecha}</td><td>${egr.producto}</td><td>${egr.cantidad}</td><td>${egr.destino}</td><td>${egr.responsable}</td><td>${egr.notas}</td></tr>`).join('')}
            </table></body></html>`;
        descargarArchivo(html, 'Egresos.html', 'text/html');
    }
}

function descargarMovimientos(formato) {
    const movimientos = [];
    datos.ingresos.forEach(ing => movimientos.push({ ...ing, tipo: 'INGRESO' }));
    datos.egresos.forEach(egr => movimientos.push({ ...egr, tipo: 'EGRESO' }));
    movimientos.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    if (formato === 'txt') {
        let contenido = 'MOVIMIENTOS\n';
        contenido += new Date().toLocaleDateString() + '\n\n';
        contenido += 'Fecha\tTipo\tProducto\tCantidad\tConcepto\n';
        movimientos.forEach(mov => {
            contenido += `${mov.fecha}\t${mov.tipo}\t${mov.producto}\t${mov.cantidad}\t${mov.proveedor || mov.destino}\n`;
        });
        descargarArchivo(contenido, 'Movimientos.txt', 'text/plain');
    } else {
        let html = `<html><head><meta charset="UTF-8"><title>Movimientos</title></head><body>
            <h1>MOVIMIENTOS</h1>
            <p>Fecha: ${new Date().toLocaleDateString()}</p>
            <table border="1" style="border-collapse: collapse; width: 100%;">
                <tr><th>Fecha</th><th>Tipo</th><th>Producto</th><th>Cantidad</th><th>Concepto</th></tr>
                ${movimientos.map(mov => `<tr><td>${mov.fecha}</td><td>${mov.tipo}</td><td>${mov.producto}</td><td>${mov.cantidad}</td><td>${mov.proveedor || mov.destino}</td></tr>`).join('')}
            </table></body></html>`;
        descargarArchivo(html, 'Movimientos.html', 'text/html');
    }
}

function descargarRequerimientos(formato) {
    if (formato === 'txt') {
        let contenido = 'REQUERIMIENTOS PENDIENTES\n';
        contenido += new Date().toLocaleDateString() + '\n\n';
        contenido += 'Fecha\tLugar\tProducto\tCantidad\tContacto\tEstado\n';
        datos.requerimientos.forEach(req => {
            contenido += `${req.fecha}\t${req.lugar}\t${req.producto}\t${req.cantidad}\t${req.contacto}\t${req.estado}\n`;
        });
        descargarArchivo(contenido, 'Requerimientos.txt', 'text/plain');
    } else {
        let html = `<html><head><meta charset="UTF-8"><title>Requerimientos</title></head><body>
            <h1>REQUERIMIENTOS PENDIENTES</h1>
            <p>Fecha: ${new Date().toLocaleDateString()}</p>
            <table border="1" style="border-collapse: collapse; width: 100%;">
                <tr><th>Fecha</th><th>Lugar</th><th>Producto</th><th>Cantidad</th><th>Contacto</th><th>Estado</th></tr>
                ${datos.requerimientos.map(req => `<tr><td>${req.fecha}</td><td>${req.lugar}</td><td>${req.producto}</td><td>${req.cantidad}</td><td>${req.contacto}</td><td>${req.estado}</td></tr>`).join('')}
            </table></body></html>`;
        descargarArchivo(html, 'Requerimientos.html', 'text/html');
    }
}

function descargarProductos(formato) {
    if (formato === 'txt') {
        let contenido = 'PRODUCTOS\n';
        contenido += new Date().toLocaleDateString() + '\n\n';
        contenido += 'Código\tNombre\tCategoría\tStock\tStock Mínimo\tPrecio\n';
        datos.productos.forEach(p => {
            contenido += `${p.codigo}\t${p.nombre}\t${p.categoria}\t${p.stock}\t${p.stockMinimo}\t${p.precio}\n`;
        });
        descargarArchivo(contenido, 'Productos.txt', 'text/plain');
    } else {
        let html = `<html><head><meta charset="UTF-8"><title>Productos</title></head><body>
            <h1>PRODUCTOS</h1>
            <p>Fecha: ${new Date().toLocaleDateString()}</p>
            <table border="1" style="border-collapse: collapse; width: 100%;">
                <tr><th>Código</th><th>Nombre</th><th>Categoría</th><th>Stock</th><th>Stock Mínimo</th><th>Precio</th></tr>
                ${datos.productos.map(p => `<tr><td>${p.codigo}</td><td>${p.nombre}</td><td>${p.categoria}</td><td>${p.stock}</td><td>${p.stockMinimo}</td><td>$${p.precio.toFixed(2)}</td></tr>`).join('')}
            </table></body></html>`;
        descargarArchivo(html, 'Productos.html', 'text/html');
    }
}

// IMPORTAR DATOS
function importarDatos(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        const contenido = e.target.result;
        const lineas = contenido.split('\n').map(l => l.trim()).filter(l => l);

        let seccionActual = '';
        const nuevosDatos = {
            productos: [],
            ingresos: [],
            egresos: [],
            requerimientos: [],
            proveedores: [],
            ubicaciones: {}
        };

        for (let linea of lineas) {
            if (linea === 'PRODUCTOS' || linea === 'INGRESOS' || linea === 'EGRESOS' || linea === 'REQUERIMIENTOS PENDIENTES' || linea === 'PROVEEDORES' || linea === 'UBICACIONES') {
                seccionActual = linea;
                continue;
            }

            if (seccionActual && !linea.includes('\t')) continue;

            const partes = linea.split('\t');
            if (partes.length < 2) continue;

            switch (seccionActual) {
                case 'PRODUCTOS':
                    if (partes.length >= 6) {
                        nuevosDatos.productos.push({
                            id: Date.now() + Math.random(),
                            nombre: partes[1],
                            codigo: partes[0],
                            categoria: partes[2],
                            stock: parseInt(partes[3]) || 0,
                            stockMinimo: parseInt(partes[4]) || 0,
                            precio: parseFloat(partes[5]) || 0
                        });
                    }
                    break;
                case 'INGRESOS':
                    if (partes.length >= 6) {
                        nuevosDatos.ingresos.push({
                            id: Date.now() + Math.random(),
                            fecha: partes[0],
                            producto: partes[1],
                            cantidad: parseInt(partes[2]) || 0,
                            proveedor: partes[3],
                            documento: partes[4],
                            notas: partes[5]
                        });
                    }
                    break;
                case 'EGRESOS':
                    if (partes.length >= 6) {
                        nuevosDatos.egresos.push({
                            id: Date.now() + Math.random(),
                            fecha: partes[0],
                            producto: partes[1],
                            cantidad: parseInt(partes[2]) || 0,
                            destino: partes[3],
                            responsable: partes[4],
                            notas: partes[5]
                        });
                    }
                    break;
                case 'REQUERIMIENTOS PENDIENTES':
                    if (partes.length >= 6) {
                        nuevosDatos.requerimientos.push({
                            id: Date.now() + Math.random(),
                            fecha: partes[0],
                            lugar: partes[1],
                            producto: partes[2],
                            cantidad: parseInt(partes[3]) || 0,
                            contacto: partes[4],
                            estado: partes[5]
                        });
                    }
                    break;
                case 'PROVEEDORES':
                    if (partes.length >= 2) {
                        nuevosDatos.proveedores.push({
                            id: Date.now() + Math.random(),
                            nombre: partes[0],
                            contacto: partes[1]
                        });
                    }
                    break;
                case 'UBICACIONES':
                    if (partes.length >= 2) {
                        const categoria = partes[0];
                        const ubicacionesStr = partes[1];
                        nuevosDatos.ubicaciones[categoria] = ubicacionesStr.split('|').map(u => u.trim());
                    }
                    break;
            }
        }

        if (confirm(`Se encontraron:\n- ${nuevosDatos.productos.length} productos\n- ${nuevosDatos.ingresos.length} ingresos\n- ${nuevosDatos.egresos.length} egresos\n- ${nuevosDatos.requerimientos.length} requerimientos\n- ${nuevosDatos.proveedores.length} proveedores\n\n¿Desea importar estos datos? Esto reemplazará los datos actuales.`)) {
            datos = nuevosDatos;
            guardarDatos();
            actualizarTodo();
            alert('Datos importados correctamente.');
        }
    };
    reader.readAsText(file);
}

// INICIAR
cargarDatos();
