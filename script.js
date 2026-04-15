let matrixA = [];
let matrixB = [];

function dibujarMatrices() {
    const rowsA = parseInt(document.getElementById('rowsA').value);
    const colsA = parseInt(document.getElementById('colsA').value);
    const rowsB = parseInt(document.getElementById('rowsB').value);
    const colsB = parseInt(document.getElementById('colsB').value);

    document.getElementById('error-message').innerText = '';

    generarGrid('matrizA', rowsA, colsA, 'A');
    generarGrid('matrizB', rowsB, colsB, 'B');

    document.getElementById('matrices-container').classList.remove('hidden');
    document.getElementById('resultado-container').classList.add('hidden');
}

function generarGrid(containerId, rows, cols, prefix) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    container.className = 'matrix-grid';
    container.style.gridTemplateColumns = `repeat(${cols}, 55px)`;

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const input = document.createElement('input');
            input.type = 'number';
            input.className = 'matrix-cell';
            input.id = `cell-${prefix}-${r}-${c}`;
            input.placeholder = '0';
            container.appendChild(input);
        }
    }
}

function leerMatriz(prefix, rows, cols) {
    const matriz = [];
    for (let r = 0; r < rows; r++) {
        const fila = [];
        for (let c = 0; c < cols; c++) {
            const val = document.getElementById(`cell-${prefix}-${r}-${c}`).value;
            if (val === '') {
                throw new Error('Todos los campos deben estar llenos.');
            }
            const num = parseFloat(val);
            if (isNaN(num)) {
                throw new Error('Todos los valores deben ser numéricos.');
            }
            fila.push(num);
        }
        matriz.push(fila);
    }
    return matriz;
}

async function calcular(modo) {
    const rowsA = parseInt(document.getElementById('rowsA').value);
    const colsA = parseInt(document.getElementById('colsA').value);
    const rowsB = parseInt(document.getElementById('rowsB').value);
    const colsB = parseInt(document.getElementById('colsB').value);
    const operacion = document.getElementById('operation').value;
    const errorDiv = document.getElementById('error-message');
    errorDiv.innerText = '';

    try {
        const matA = leerMatriz('A', rowsA, colsA);
        const matB = leerMatriz('B', rowsB, colsB);

        // Validation for operations
        if (operacion === 'suma' && (rowsA !== rowsB || colsA !== colsB)) {
            throw new Error('Para sumar matrices, deben tener las mismas dimensiones.');
        }
        if (operacion === 'multiplicacion' && colsA !== rowsB) {
            throw new Error('Para multiplicar, las columnas de A deben ser iguales a las filas de B.');
        }

        let resultado = null;

        if (modo === 'local') {
            document.getElementById('modo-resultado').innerText = 'Local (Cálculo en Navegador)';
            resultado = calcularLocalmente(matA, matB, operacion);
            mostrarResultado(resultado);
        } else {
            let port = modo === 'node' ? 3000 : 5000;
            document.getElementById('modo-resultado').innerText = modo === 'node' ? 'Servidor NodeJS' : 'Servidor Python';
            
            // Send request to corresponding backend
            const response = await fetch(`http://localhost:${port}/calcular`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ a: matA, b: matB, op: operacion })
            });
            
            if (!response.ok) {
                const text = await response.text();
                throw new Error(text || 'Error en el servidor');
            }
            
            const data = await response.json();
            if (data.error) throw new Error(data.error);
            mostrarResultado(data.resultado);
        }
    } catch (e) {
        errorDiv.innerText = e.message;
        document.getElementById('resultado-container').classList.add('hidden');
    }
}

function calcularLocalmente(a, b, op) {
    const rowsA = a.length;
    const colsA = a[0].length;
    const rowsB = b.length;
    const colsB = b[0].length;
    
    let res = [];

    if (op === 'suma') {
        for (let r = 0; r < rowsA; r++) {
            let fila = [];
            for (let c = 0; c < colsA; c++) {
                fila.push(a[r][c] + b[r][c]);
            }
            res.push(fila);
        }
    } else if (op === 'multiplicacion') {
        for (let r = 0; r < rowsA; r++) {
            let fila = [];
            for (let c = 0; c < colsB; c++) {
                let sum = 0;
                for (let k = 0; k < colsA; k++) {
                    sum += a[r][k] * b[k][c];
                }
                fila.push(sum);
            }
            res.push(fila);
        }
    }
    return res;
}

function mostrarResultado(matrix) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    const container = document.getElementById('resultado');
    container.innerHTML = '';
    
    const viewGrid = document.createElement('div');
    viewGrid.className = 'matrix-grid';
    viewGrid.style.gridTemplateColumns = `repeat(${cols}, 55px)`;
    
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const div = document.createElement('div');
            div.className = 'matrix-cell';
            div.style.lineHeight = '30px';
            div.style.border = '1px solid #ccc';
            div.style.backgroundColor = '#fafafa';
            div.innerText = matrix[r][c];
            viewGrid.appendChild(div);
        }
    }
    container.appendChild(viewGrid);
    document.getElementById('resultado-container').classList.remove('hidden');
}
