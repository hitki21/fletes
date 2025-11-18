// ================== UTILIDADES GENERALES ==================
function parsearDatos(texto) {
    if (!texto) return [];
    const partes = texto
        .replace(/,/g, " ")
        .split(/\s+/)
        .filter(p => p.length > 0);

    const numeros = [];
    for (const p of partes) {
        const valor = Number(p);
        if (isNaN(valor)) {
            return null;
        }
        numeros.push(valor);
    }
    return numeros;
}

function parseProb(value) {
    const x = Number(value);
    if (isNaN(x) || x < 0 || x > 1) return null;
    return x;
}

// ================== ESTADISTICA DESCRIPTIVA ==================
function media(datos) {
    const n = datos.length;
    if (n === 0) return null;
    const suma = datos.reduce((acc, x) => acc + x, 0);
    return suma / n;
}

function rango(datos) {
    if (datos.length === 0) return null;
    const min = Math.min(...datos);
    const max = Math.max(...datos);
    return { min, max, rango: max - min };
}

function varianzaMuestral(datos) {
    const n = datos.length;
    if (n < 2) return null;
    const m = media(datos);
    const sumaCuadrados = datos
        .map(x => (x - m) ** 2)
        .reduce((acc, v) => acc + v, 0);
    return sumaCuadrados / (n - 1);
}

function desviacionEstandarMuestral(datos) {
    const v = varianzaMuestral(datos);
    if (v === null) return null;
    return Math.sqrt(v);
}

// ================== DISTRIBUCION DE FRECUENCIAS AGRUPADAS ==================
function construirDistribucionFrecuencias(datos, kManual) {
    const n = datos.length;
    const min = Math.min(...datos);
    const max = Math.max(...datos);
    const rangoValor = max - min;

    let k;
    if (kManual && kManual > 0) {
        k = kManual;
    } else {
        k = Math.round(1 + 3.322 * Math.log10(n)); // Sturges
        if (k < 1) k = 1;
    }

    let amplitud = rangoValor / k;
    const factor = 100;
    amplitud = Math.ceil(amplitud * factor) / factor;
    if (!isFinite(amplitud) || amplitud === 0) amplitud = 1;

    const filas = [];
    let li = min;
    let Fi = 0;
    let Hi = 0;

    for (let i = 0; i < k; i++) {
        let ls;
        if (i === k - 1) {
            ls = max + 0.000001;
        } else {
            ls = li + amplitud;
        }

        let fi = 0;
        for (const x of datos) {
            if (i === k - 1) {
                if (x >= li && x <= max) fi++;
            } else {
                if (x >= li && x < ls) fi++;
            }
        }

        Fi += fi;
        const hi = fi / n;
        Hi += hi;
        const xi = (li + ls) / 2;

        filas.push({
            li,
            ls,
            xi,
            fi,
            Fi,
            hi,
            Hi
        });

        li = ls;
    }

    return {
        n,
        min,
        max,
        rango: rangoValor,
        k,
        amplitud,
        filas
    };
}

// ================== MEDIDAS DE POSICION ==================
function calcularMedidaPosicion(datos, tipo, k) {
    const n = datos.length;
    if (n === 0) return null;

    let m;
    let etiqueta;

    if (tipo === "Q") {
        m = 4;
        etiqueta = "Q" + k;
        if (k < 1 || k > 3) {
            return { error: "Para cuartiles, k debe estar entre 1 y 3." };
        }
    } else if (tipo === "D") {
        m = 10;
        etiqueta = "D" + k;
        if (k < 1 || k > 9) {
            return { error: "Para deciles, k debe estar entre 1 y 9." };
        }
    } else if (tipo === "P") {
        m = 100;
        etiqueta = "P" + k;
        if (k < 1 || k > 99) {
            return { error: "Para percentiles, k debe estar entre 1 y 99." };
        }
    } else {
        return { error: "Tipo de medida de posicion no valido." };
    }

    const ordenados = [...datos].sort((a, b) => a - b);
    const L = (k * (n + 1)) / m;

    if (L <= 1) {
        return {
            etiqueta,
            valor: ordenados[0],
            detalle: `L = ${L.toFixed(4)} (se aproxima al primer dato ordenado).`,
            ordenados
        };
    }
    if (L >= n) {
        return {
            etiqueta,
            valor: ordenados[n - 1],
            detalle: `L = ${L.toFixed(4)} (se aproxima al ultimo dato ordenado).`,
            ordenados
        };
    }

    const Li = Math.floor(L);
    const frac = L - Li;
    const xLi = ordenados[Li - 1];
    const xLi1 = ordenados[Li];

    const valor = xLi + frac * (xLi1 - xLi);

    return {
        etiqueta,
        valor,
        detalle:
            `Posicion teorica L = ${L.toFixed(4)}, entre x(${Li}) = ${xLi} y x(${Li + 1}) = ${xLi1}.`,
        ordenados
    };
}

// ================== CONTEO: PERMUTACIONES Y COMBINACIONES ==================
function factorial(n) {
    if (!Number.isInteger(n) || n < 0) return null;
    let res = 1;
    for (let i = 2; i <= n; i++) res *= i;
    return res;
}

function permutaciones(n, r) {
    if (!Number.isInteger(n) || !Number.isInteger(r)) return null;
    if (n < 0 || r < 0 || r > n) return null;
    const fn = factorial(n);
    const fnr = factorial(n - r);
    if (fn === null || fnr === null) return null;
    return fn / fnr;
}

function combinaciones(n, r) {
    if (!Number.isInteger(n) || !Number.isInteger(r)) return null;
    if (n < 0 || r < 0 || r > n) return null;
    const fn = factorial(n);
    const fr = factorial(r);
    const fnr = factorial(n - r);
    if (fn === null || fr === null || fnr === null) return null;
    return fn / (fr * fnr);
}

function combinacionesConRepeticion(n, r) {
    if (!Number.isInteger(n) || !Number.isInteger(r)) return null;
    if (n <= 0 || r < 0) return null;
    return combinaciones(n + r - 1, r);
}

// ================== VARIABLE ALEATORIA DISCRETA ==================
function esperanzaDiscreta(valores, probs) {
    const n = valores.length;
    let ex = 0;
    for (let i = 0; i < n; i++) {
        ex += valores[i] * probs[i];
    }
    return ex;
}

function varianzaDiscreta(valores, probs) {
    const n = valores.length;
    let ex2 = 0;
    for (let i = 0; i < n; i++) {
        ex2 += (valores[i] ** 2) * probs[i];
    }
    const ex = esperanzaDiscreta(valores, probs);
    return ex2 - ex * ex;
}

function pmfBinomial(n, p, x) {
    if (!Number.isInteger(n) || !Number.isInteger(x)) return null;
    if (n < 0 || x < 0 || x > n) return null;
    if (p < 0 || p > 1) return null;
    const c = combinaciones(n, x);
    if (c === null) return null;
    return c * Math.pow(p, x) * Math.pow(1 - p, n - x);
}
function pmfHipergeom(N, K, n, x) {
    if (![N, K, n, x].every(Number.isInteger)) return null;
    if (N <= 0 || K < 0 || n < 0 || x < 0) return null;
    if (K > N || n > N) return null;
    if (x > K || x > n) return null;

    const num1 = combinaciones(K, x);
    const num2 = combinaciones(N - K, n - x);
    const den = combinaciones(N, n);
    if (num1 === null || num2 === null || den === null || den === 0) return null;
    return (num1 * num2) / den;
}

function pmfBinomialNeg(r, p, x) {
    if (!Number.isInteger(r) || !Number.isInteger(x)) return null;
    if (r <= 0 || x < r) return null;
    if (p < 0 || p > 1) return null;
    const c = combinaciones(x - 1, r - 1);
    if (c === null) return null;
    return c * Math.pow(p, r) * Math.pow(1 - p, x - r);
}

function pmfGeometrica(p, x) {
    if (!Number.isInteger(x) || x <= 0) return null;
    if (p < 0 || p > 1) return null;
    return Math.pow(1 - p, x - 1) * p;
}

function pmfMultinomial(n, probs, xs) {
    if (!Number.isInteger(n) || n < 0) return null;
    if (probs.length !== xs.length) return null;

    let sumaX = 0;
    let sumaP = 0;
    for (let i = 0; i < xs.length; i++) {
        const xi = xs[i];
        const pi = probs[i];
        if (!Number.isInteger(xi) || xi < 0) return null;
        if (isNaN(pi) || pi < 0 || pi > 1) return null;
        sumaX += xi;
        sumaP += pi;
    }
    if (sumaX !== n) return null;
    if (Math.abs(sumaP - 1) > 1e-6) return null;

    let coef = factorial(n);
    if (coef === null) return null;
    for (const xi of xs) {
        const fxi = factorial(xi);
        if (fxi === null || fxi === 0) return null;
        coef /= fxi;
    }

    let prod = 1;
    for (let i = 0; i < probs.length; i++) {
        prod *= Math.pow(probs[i], xs[i]);
    }
    return coef * prod;
}

// ================== INICIALIZACION DE EVENTOS ==================
document.addEventListener("DOMContentLoaded", () => {
    // ----- MODULO MEDIDAS DE VARIABILIDAD -----
    const txtDatosVar = document.getElementById("datos-variabilidad");
    const btnCalcularVar = document.getElementById("btn-calcular-variabilidad");
    const salidaVar = document.getElementById("salida-variabilidad");
    const errorVar = document.getElementById("error-variabilidad");

    const chkMedia = document.getElementById("chk-media");
    const chkRango = document.getElementById("chk-rango");
    const chkVarMuestral = document.getElementById("chk-var-muestral");
    const chkDesvMuestral = document.getElementById("chk-desv-muestral");
    const chkCV = document.getElementById("chk-cv");

        // ----- MODULO DISTRIBUCIONES DISCRETAS II -----

    // Multinomial
    const multiProbsInput = document.getElementById("multi-probs");
    const multiXsInput = document.getElementById("multi-xs");
    const btnMulti = document.getElementById("btn-calcular-multi");
    const salidaMulti = document.getElementById("salida-multi");
    const errorMulti = document.getElementById("error-multi");

    btnMulti.addEventListener("click", () => {
        errorMulti.textContent = "";
        salidaMulti.innerHTML = "";

        const probsTxt = multiProbsInput.value.trim();
        const xsTxt = multiXsInput.value.trim();
        if (!probsTxt || !xsTxt) {
            errorMulti.textContent = "Ingresa probabilidades y conteos.";
            return;
        }

        const probParts = probsTxt.replace(/,/g, " ").split(/\s+/).filter(p => p.length > 0);
        const probs = probParts.map(p => parseFloat(p));

        if (probs.some(p => isNaN(p) || p < 0 || p > 1)) {
            errorMulti.textContent = "Todas las probabilidades deben estar entre 0 y 1.";
            return;
        }

        const xs = parsearDatos(xsTxt);
        if (xs === null) {
            errorMulti.textContent = "Los conteos x_i deben ser numeros.";
            return;
        }
        if (probs.length !== xs.length) {
            errorMulti.textContent = "La cantidad de p_i y x_i debe coincidir.";
            return;
        }
        if (!xs.every(Number.isInteger) || xs.some(v => v < 0)) {
            errorMulti.textContent = "Cada x_i debe ser un entero mayor o igual a 0.";
            return;
        }

        const nTotal = xs.reduce((a, b) => a + b, 0);
        const prob = pmfMultinomial(nTotal, probs, xs);
        if (prob === null) {
            errorMulti.textContent = "Datos inconsistentes (revisa que sum x_i = n y sum p_i = 1).";
            return;
        }

        salidaMulti.innerHTML = `
            <p>n = sum x_i = ${nTotal}</p>
            <p>p_i = [${probs.map(p => p.toFixed(4)).join(", ")}]</p>
            <p>x_i = [${xs.join(", ")}]</p>
            <p>P(X1=x1,...,Xk=xk) = <strong>${prob.toFixed(6)}</strong></p>
        `;
    });

    // Hipergeometrica
    const hipN = document.getElementById("hip-N");
    const hipK = document.getElementById("hip-K");
    const hipn = document.getElementById("hip-n");
    const hipx = document.getElementById("hip-x");
    const btnHip = document.getElementById("btn-calcular-hip");
    const salidaHip = document.getElementById("salida-hip");
    const errorHip = document.getElementById("error-hip");

    btnHip.addEventListener("click", () => {
        errorHip.textContent = "";
        salidaHip.innerHTML = "";

        const N = Number(hipN.value);
        const K = Number(hipK.value);
        const n = Number(hipn.value);
        const x = Number(hipx.value);

        if (![N, K, n, x].every(Number.isInteger)) {
            errorHip.textContent = "Todos los parametros deben ser enteros.";
            return;
        }

        const prob = pmfHipergeom(N, K, n, x);
        if (prob === null) {
            errorHip.textContent = "Parametros invalidos (revisa que 0 <= x <= K, x <= n, n <= N, K <= N).";
            return;
        }

        const ex = n * (K / N);
        const varx = n * (K / N) * (1 - K / N) * ((N - n) / (N - 1));

        salidaHip.innerHTML = `
            <p>Hipergeom(N=${N}, K=${K}, n=${n})</p>
            <p>P(X = ${x}) = <strong>${prob.toFixed(6)}</strong></p>
            <p>E(X) = n * (K/N) = <strong>${ex.toFixed(6)}</strong></p>
            <p>Var(X) = n (K/N)(1-K/N) (N-n)/(N-1) = <strong>${varx.toFixed(6)}</strong></p>
        `;
    });

    // Binomial negativa
    const nbR = document.getElementById("nb-r");
    const nbP = document.getElementById("nb-p");
    const nbX = document.getElementById("nb-x");
    const btnNb = document.getElementById("btn-calcular-nb");
    const salidaNb = document.getElementById("salida-nb");
    const errorNb = document.getElementById("error-nb");

    btnNb.addEventListener("click", () => {
        errorNb.textContent = "";
        salidaNb.innerHTML = "";

        const r = Number(nbR.value);
        const p = parseProb(nbP.value);
        const x = Number(nbX.value);

        if (!Number.isInteger(r) || r <= 0) {
            errorNb.textContent = "r debe ser un entero mayor o igual a 1.";
            return;
        }
        if (p === null) {
            errorNb.textContent = "p debe estar entre 0 y 1.";
            return;
        }
        if (!Number.isInteger(x) || x < r) {
            errorNb.textContent = "x debe ser un entero mayor o igual a r.";
            return;
        }

        const prob = pmfBinomialNeg(r, p, x);
        if (prob === null) {
            errorNb.textContent = "No se pudo calcular la binomial negativa.";
            return;
        }

        const ex = r / p;
        const varx = (r * (1 - p)) / (p * p);

        salidaNb.innerHTML = `
            <p>X ~ BinNeg(r=${r}, p=${p})</p>
            <p>P(X = ${x}) = <strong>${prob.toFixed(6)}</strong></p>
            <p>E(X) = r / p = <strong>${ex.toFixed(6)}</strong></p>
            <p>Var(X) = r(1-p)/p^2 = <strong>${varx.toFixed(6)}</strong></p>
        `;
    });

    // Geometrica
    const geoP = document.getElementById("geo-p");
    const geoX = document.getElementById("geo-x");
    const btnGeo = document.getElementById("btn-calcular-geo");
    const salidaGeo = document.getElementById("salida-geo");
    const errorGeo = document.getElementById("error-geo");

    btnGeo.addEventListener("click", () => {
        errorGeo.textContent = "";
        salidaGeo.innerHTML = "";

        const p = parseProb(geoP.value);
        const x = Number(geoX.value);

        if (p === null) {
            errorGeo.textContent = "p debe estar entre 0 y 1.";
            return;
        }
        if (!Number.isInteger(x) || x <= 0) {
            errorGeo.textContent = "x debe ser un entero mayor o igual a 1.";
            return;
        }

        const prob = pmfGeometrica(p, x);
        if (prob === null) {
            errorGeo.textContent = "No se pudo calcular la geometrica.";
            return;
        }

        const ex = 1 / p;
        const varx = (1 - p) / (p * p);

        salidaGeo.innerHTML = `
            <p>X ~ Geo(p=${p})</p>
            <p>P(X = ${x}) = (1-p)^{x-1} p = <strong>${prob.toFixed(6)}</strong></p>
            <p>E(X) = 1/p = <strong>${ex.toFixed(6)}</strong></p>
            <p>Var(X) = (1-p)/p^2 = <strong>${varx.toFixed(6)}</strong></p>
        `;
    });


    btnCalcularVar.addEventListener("click", () => {
        errorVar.textContent = "";
        salidaVar.innerHTML = "";

        const texto = txtDatosVar.value.trim();
        const datos = parsearDatos(texto);

        if (datos === null) {
            errorVar.textContent = "Error: hay valores que no son numericos. Revisa los datos.";
            return;
        }

        if (datos.length === 0) {
            errorVar.textContent = "Por favor ingresa al menos un dato.";
            return;
        }

        const lineas = [];

        if (chkMedia.checked) {
            const m = media(datos);
            lineas.push(`Media (promedio): ${m.toFixed(4)}`);
        }

        if (chkRango.checked) {
            const r = rango(datos);
            if (r) {
                lineas.push(`Minimo: ${r.min}, Maximo: ${r.max}, Rango: ${r.rango}`);
            } else {
                lineas.push("No se puede calcular el rango (no hay datos).");
            }
        }

        if (chkVarMuestral.checked) {
            const v = varianzaMuestral(datos);
            if (v === null) {
                lineas.push("Varianza muestral: se requieren al menos 2 datos.");
            } else {
                lineas.push(`Varianza muestral (s^2): ${v.toFixed(4)}`);
            }
        }

        if (chkDesvMuestral.checked) {
            const s = desviacionEstandarMuestral(datos);
            if (s === null) {
                lineas.push("Desviacion estandar muestral: se requieren al menos 2 datos.");
            } else {
                lineas.push(`Desviacion estandar muestral (s): ${s.toFixed(4)}`);
            }
        }

        if (chkCV.checked) {
            const m = media(datos);
            const s = desviacionEstandarMuestral(datos);
            if (m === 0 || m === null || s === null) {
                lineas.push("Coeficiente de variacion: no se puede calcular (media = 0 o datos insuficientes).");
            } else {
                const cv = s / m;
                lineas.push(`Coeficiente de variacion (CV = s / media): ${cv.toFixed(4)}`);
            }
        }

        if (lineas.length === 0) {
            lineas.push("No has seleccionado ninguna medida para calcular.");
        }

        salidaVar.innerHTML = lineas.map(t => `<p>${t}</p>`).join("");
    });

    // ----- MODULO DISTRIBUCION DE FRECUENCIAS -----
    const txtDatosFreq = document.getElementById("datos-frecuencias");
    const btnCalcularFreq = document.getElementById("btn-calcular-frecuencias");
    const salidaFreq = document.getElementById("salida-frecuencias");
    const errorFreq = document.getElementById("error-frecuencias");

    const radioSturges = document.getElementById("modo-sturges");
    const radioManual = document.getElementById("modo-manual");
    const inputClasesManual = document.getElementById("clases-manual");

    btnCalcularFreq.addEventListener("click", () => {
        errorFreq.textContent = "";
        salidaFreq.innerHTML = "";

        const texto = txtDatosFreq.value.trim();
        const datos = parsearDatos(texto);

        if (datos === null) {
            errorFreq.textContent = "Error: hay valores que no son numericos. Revisa los datos.";
            return;
        }

        if (datos.length < 2) {
            errorFreq.textContent = "Se requieren al menos 2 datos para construir una distribucion de frecuencias.";
            return;
        }

        let kManual = null;
        if (radioManual.checked) {
            const valor = Number(inputClasesManual.value);
            if (!Number.isInteger(valor) || valor <= 0) {
                errorFreq.textContent = "Ingresa un numero entero positivo de clases.";
                return;
            }
            kManual = valor;
        }

        const dist = construirDistribucionFrecuencias(datos, kManual);

        let html = "";
        html += `<p>n = ${dist.n}, Minimo = ${dist.min}, Maximo = ${dist.max}, Rango ≈ ${dist.rango.toFixed(4)}</p>`;
        html += `<p>Numero de clases (k) = ${dist.k}, Amplitud aproximada (h) ≈ ${dist.amplitud.toFixed(4)}</p>`;

        html += `
            <table class="tabla-frecuencias">
                <thead>
                    <tr>
                        <th>Clase</th>
                        <th>Limite inferior</th>
                        <th>Limite superior</th>
                        <th>Marca de clase (xi)</th>
                        <th>fi</th>
                        <th>Fi</th>
                        <th>hi</th>
                        <th>Hi</th>
                    </tr>
                </thead>
                <tbody>
        `;

        dist.filas.forEach((fila, idx) => {
            html += `
                <tr>
                    <td>${idx + 1}</td>
                    <td>${fila.li.toFixed(4)}</td>
                    <td>${fila.ls.toFixed(4)}</td>
                    <td>${fila.xi.toFixed(4)}</td>
                    <td>${fila.fi}</td>
                    <td>${fila.Fi}</td>
                    <td>${fila.hi.toFixed(4)}</td>
                    <td>${fila.Hi.toFixed(4)}</td>
                </tr>
            `;
        });

        html += `
                </tbody>
            </table>
        `;

        salidaFreq.innerHTML = html;
    });

    // ----- MODULO MEDIDAS DE POSICION -----
    const txtDatosPos = document.getElementById("datos-posicion");
    const btnCalcularPos = document.getElementById("btn-calcular-posicion");
    const salidaPos = document.getElementById("salida-posicion");
    const errorPos = document.getElementById("error-posicion");
    const selectTipoPos = document.getElementById("tipo-posicion");
    const inputKPos = document.getElementById("k-posicion");

    btnCalcularPos.addEventListener("click", () => {
        errorPos.textContent = "";
        salidaPos.innerHTML = "";

        const texto = txtDatosPos.value.trim();
        const datos = parsearDatos(texto);

        if (datos === null) {
            errorPos.textContent = "Error: hay valores que no son numericos. Revisa los datos.";
            return;
        }

        if (datos.length === 0) {
            errorPos.textContent = "Por favor ingresa al menos un dato.";
            return;
        }

        const tipo = selectTipoPos.value;
        const k = Number(inputKPos.value);

        if (!Number.isInteger(k) || k <= 0) {
            errorPos.textContent = "k debe ser un numero entero positivo.";
            return;
        }

        const resultado = calcularMedidaPosicion(datos, tipo, k);
        if (resultado && resultado.error) {
            errorPos.textContent = resultado.error;
            return;
        }

        const ordenadosTxt = resultado.ordenados.join(", ");

        let nombreTipo = "";
        if (tipo === "Q") nombreTipo = "Cuartil";
        if (tipo === "D") nombreTipo = "Decil";
        if (tipo === "P") nombreTipo = "Percentil";

        salidaPos.innerHTML = `
            <p>Datos ordenados: [${ordenadosTxt}]</p>
            <p>${nombreTipo} ${resultado.etiqueta}: <strong>${resultado.valor.toFixed(4)}</strong></p>
            <p>${resultado.detalle}</p>
        `;
    });

    // ----- MODULO PROBABILIDAD Y CONTEO -----
    const nConteo = document.getElementById("n-conteo");
    const rConteo = document.getElementById("r-conteo");
    const tipoConteo = document.getElementById("tipo-conteo");
    const btnCalcularConteo = document.getElementById("btn-calcular-conteo");
    const salidaConteo = document.getElementById("salida-conteo");
    const errorConteo = document.getElementById("error-conteo");

    const favProb = document.getElementById("fav-prob");
    const totProb = document.getElementById("tot-prob");
    const btnCalcularProb = document.getElementById("btn-calcular-prob");
    const salidaProb = document.getElementById("salida-prob");
    const errorProb = document.getElementById("error-prob");

    btnCalcularConteo.addEventListener("click", () => {
        errorConteo.textContent = "";
        salidaConteo.innerHTML = "";

        const n = Number(nConteo.value);
        const r = Number(rConteo.value);
        const tipo = tipoConteo.value;

        if (!Number.isInteger(n) || n < 0) {
            errorConteo.textContent = "n debe ser un entero mayor o igual a 0.";
            return;
        }
        if (!Number.isInteger(r) || r < 0) {
            errorConteo.textContent = "r debe ser un entero mayor o igual a 0.";
            return;
        }

        let resultado = null;
        let descripcion = "";

        if (tipo === "fact") {
            const f = factorial(n);
            if (f === null) {
                errorConteo.textContent = "No se pudo calcular n! (n invalido).";
                return;
            }
            resultado = f;
            descripcion = `Permutaciones de n elementos: n! = ${n}!`;
        } else if (tipo === "perm") {
            const p = permutaciones(n, r);
            if (p === null) {
                errorConteo.textContent = "No se pudo calcular P(n,r). Verifica que 0 <= r <= n.";
                return;
            }
            resultado = p;
            descripcion = `Permutaciones P(n,r) = n! / (n-r)! = P(${n}, ${r})`;
        } else if (tipo === "comb") {
            const c = combinaciones(n, r);
            if (c === null) {
                errorConteo.textContent = "No se pudo calcular C(n,r). Verifica que 0 <= r <= n.";
                return;
            }
            resultado = c;
            descripcion = `Combinaciones C(n,r) = n! / (r!(n-r)!) = C(${n}, ${r})`;
        } else if (tipo === "combRep") {
            const cr = combinacionesConRepeticion(n, r);
            if (cr === null) {
                errorConteo.textContent = "No se pudo calcular combinaciones con repeticion. Verifica n > 0 y r >= 0.";
                return;
            }
            resultado = cr;
            descripcion = `Combinaciones con repeticion C(n+r-1, r) = C(${n + r - 1}, ${r})`;
        } else {
            errorConteo.textContent = "Tipo de conteo no valido.";
            return;
        }

        salidaConteo.innerHTML = `
            <p>${descripcion}</p>
            <p><strong>Resultado:</strong> ${resultado}</p>
        `;
    });

    btnCalcularProb.addEventListener("click", () => {
        errorProb.textContent = "";
        salidaProb.innerHTML = "";

        const fav = Number(favProb.value);
        const tot = Number(totProb.value);

        if (!Number.isInteger(fav) || fav < 0) {
            errorProb.textContent = "Los casos favorables deben ser un entero mayor o igual a 0.";
            return;
        }
        if (!Number.isInteger(tot) || tot <= 0) {
            errorProb.textContent = "Los casos posibles deben ser un entero mayor a 0.";
            return;
        }
        if (fav > tot) {
            errorProb.textContent = "Los casos favorables no pueden ser mayores que los posibles.";
            return;
        }

        const p = fav / tot;

        salidaProb.innerHTML = `
            <p>P(A) = favorables / posibles = ${fav} / ${tot}</p>
            <p><strong>P(A) = ${p.toFixed(6)}</strong></p>
        `;
    });

    // ----- MODULO PROBABILIDAD CONDICIONAL Y BAYES -----
    const pAInput = document.getElementById("p-a");
    const pBInput = document.getElementById("p-b");
    const pAIBInput = document.getElementById("p-aib");
    const btnCond = document.getElementById("btn-calcular-cond");
    const salidaCond = document.getElementById("salida-cond");
    const errorCond = document.getElementById("error-cond");

    btnCond.addEventListener("click", () => {
        errorCond.textContent = "";
        salidaCond.innerHTML = "";

        const pA = parseProb(pAInput.value);
        const pB = parseProb(pBInput.value);
        const pAIB = parseProb(pAIBInput.value);

        if (pA === null || pB === null || pAIB === null) {
            errorCond.textContent = "Todas las probabilidades deben ser numeros entre 0 y 1.";
            return;
        }
        if (pAIB > pA + 1e-9 || pAIB > pB + 1e-9) {
            errorCond.textContent = "P(A ∩ B) no puede ser mayor que P(A) ni que P(B).";
            return;
        }

        let texto = "";
        texto += `<p>P(A) = ${pA.toFixed(4)}, P(B) = ${pB.toFixed(4)}, P(A ∩ B) = ${pAIB.toFixed(4)}</p>`;

        if (pB > 0) {
            const pAcondB = pAIB / pB;
            texto += `<p>P(A | B) = P(A ∩ B) / P(B) = ${pAcondB.toFixed(6)}</p>`;
        } else {
            texto += `<p>No se puede calcular P(A | B) porque P(B) = 0.</p>`;
        }

        if (pA > 0) {
            const pBcondA = pAIB / pA;
            texto += `<p>P(B | A) = P(A ∩ B) / P(A) = ${pBcondA.toFixed(6)}</p>`;
        } else {
            texto += `<p>No se puede calcular P(B | A) porque P(A) = 0.</p>`;
        }

        const pAporB = pA * pB;
        const diff = Math.abs(pAIB - pAporB);

        if (diff < 1e-6) {
            texto += `<p><strong>Independencia:</strong> P(A ∩ B) ≈ P(A)P(B), por lo que A y B se pueden considerar independientes.</p>`;
        } else {
            texto += `<p><strong>Independencia:</strong> P(A ∩ B) ≠ P(A)P(B), por lo que A y B NO son independientes.</p>`;
        }

        salidaCond.innerHTML = texto;
    });

    const pA1Input = document.getElementById("p-a1");
    const pA2Input = document.getElementById("p-a2");
    const pA3Input = document.getElementById("p-a3");
    const pBA1Input = document.getElementById("p-b-a1");
    const pBA2Input = document.getElementById("p-b-a2");
    const pBA3Input = document.getElementById("p-b-a3");

    const btnBayes = document.getElementById("btn-calcular-bayes");
    const salidaBayes = document.getElementById("salida-bayes");
    const errorBayes = document.getElementById("error-bayes");

    btnBayes.addEventListener("click", () => {
        errorBayes.textContent = "";
        salidaBayes.innerHTML = "";

        const priors = [];
        const conds = [];

        const entradas = [
            { pA: pA1Input.value, pB_A: pBA1Input.value, etiqueta: "A1" },
            { pA: pA2Input.value, pB_A: pBA2Input.value, etiqueta: "A2" },
            { pA: pA3Input.value, pB_A: pBA3Input.value, etiqueta: "A3" }
        ];

        entradas.forEach(e => {
            const pA = parseProb(e.pA);
            const pB_A = parseProb(e.pB_A);

            if (pA !== null && pB_A !== null) {
                priors.push({ etiqueta: e.etiqueta, pA });
                conds.push({ etiqueta: e.etiqueta, pB_A });
            }
        });

        if (priors.length === 0) {
            errorBayes.textContent = "Ingresa al menos un par P(Ai) y P(B | Ai) valido.";
            return;
        }

        const sumaPriors = priors.reduce((acc, x) => acc + x.pA, 0);
        if (Math.abs(sumaPriors - 1) > 1e-6) {
            errorBayes.textContent = "La suma de las probabilidades a priori P(Ai) debe ser 1.";
            return;
        }

        let pB = 0;
        const terminos = [];

        priors.forEach(p => {
            const c = conds.find(cn => cn.etiqueta === p.etiqueta);
            const termino = c.pB_A * p.pA;
            terminos.push({ etiqueta: p.etiqueta, valor: termino, pA: p.pA, pB_A: c.pB_A });
            pB += termino;
        });

        if (pB === 0) {
            errorBayes.textContent = "P(B) resulta 0; no se pueden calcular las probabilidades posteriores.";
            return;
        }

        let html = "";
        html += `<p>P(B) = sum P(B | Ai) P(Ai) = ${pB.toFixed(6)}</p>`;
        html += `<p>Probabilidades posteriores P(Ai | B):</p>`;

        html += `<table class="tabla-frecuencias">
                    <thead>
                        <tr>
                            <th>Ai</th>
                            <th>P(Ai)</th>
                            <th>P(B | Ai)</th>
                            <th>P(B | Ai) P(Ai)</th>
                            <th>P(Ai | B)</th>
                        </tr>
                    </thead>
                    <tbody>`;

        terminos.forEach(t => {
            const posterior = t.valor / pB;
            html += `<tr>
                        <td>${t.etiqueta}</td>
                        <td>${t.pA.toFixed(4)}</td>
                        <td>${t.pB_A.toFixed(4)}</td>
                        <td>${t.valor.toFixed(6)}</td>
                        <td>${posterior.toFixed(6)}</td>
                    </tr>`;
        });

        html += `</tbody></table>`;

        salidaBayes.innerHTML = html;
    });

    // ----- MODULO VARIABLE ALEATORIA DISCRETA Y BINOMIAL -----
    // Variable discreta general
    const vaValoresInput = document.getElementById("va-valores");
    const vaProbsInput = document.getElementById("va-probs");
    const btnVa = document.getElementById("btn-calcular-va");
    const salidaVa = document.getElementById("salida-va");
    const errorVa = document.getElementById("error-va");

    btnVa.addEventListener("click", () => {
        errorVa.textContent = "";
        salidaVa.innerHTML = "";

        const valsTexto = vaValoresInput.value.trim();
        const probsTexto = vaProbsInput.value.trim();

        if (!valsTexto || !probsTexto) {
            errorVa.textContent = "Ingresa valores y probabilidades.";
            return;
        }

        const valores = parsearDatos(valsTexto);
        if (valores === null) {
            errorVa.textContent = "Los valores de X deben ser numericos.";
            return;
        }

        const partesProb = probsTexto
            .replace(/,/g, " ")
            .split(/\s+/)
            .filter(p => p.length > 0);

        const probs = [];
        for (const p of partesProb) {
            const v = parseFloat(p);
            if (isNaN(v) || v < 0 || v > 1) {
                errorVa.textContent = "Todas las probabilidades p(x) deben estar entre 0 y 1.";
                return;
            }
            probs.push(v);
        }

        if (valores.length !== probs.length) {
            errorVa.textContent = "La cantidad de valores de X y de probabilidades debe coincidir.";
            return;
        }

        const sumaP = probs.reduce((acc, x) => acc + x, 0);
        if (Math.abs(sumaP - 1) > 1e-6) {
            errorVa.textContent = "La suma de las probabilidades debe ser 1 (o muy cercana). Suma actual: " + sumaP.toFixed(6);
            return;
        }

        const ex = esperanzaDiscreta(valores, probs);
        const varx = varianzaDiscreta(valores, probs);
        const desvx = Math.sqrt(varx);

        let html = "";
        html += `<p>Valores de X: [${valores.join(", ")}]</p>`;
        html += `<p>Probabilidades p(x): [${probs.map(p => p.toFixed(4)).join(", ")}]</p>`;
        html += `<p>E(X) = sum x p(x) = <strong>${ex.toFixed(6)}</strong></p>`;
        html += `<p>Var(X) = E(X^2) - [E(X)]^2 = <strong>${varx.toFixed(6)}</strong></p>`;
        html += `<p>Desviacion estandar de X = <strong>${desvx.toFixed(6)}</strong></p>`;

        salidaVa.innerHTML = html;
    });

    // Distribucion binomial
    const binNInput = document.getElementById("bin-n");
    const binPInput = document.getElementById("bin-p");
    const binXInput = document.getElementById("bin-x");
    const btnBin = document.getElementById("btn-calcular-bin");
    const salidaBin = document.getElementById("salida-bin");
    const errorBin = document.getElementById("error-bin");

    btnBin.addEventListener("click", () => {
        errorBin.textContent = "";
        salidaBin.innerHTML = "";

        const n = Number(binNInput.value);
        const p = parseProb(binPInput.value);
        const x = Number(binXInput.value);

        if (!Number.isInteger(n) || n < 0) {
            errorBin.textContent = "n debe ser un entero mayor o igual a 0.";
            return;
        }
        if (p === null) {
            errorBin.textContent = "p debe ser un numero entre 0 y 1.";
            return;
        }
        if (!Number.isInteger(x) || x < 0 || x > n) {
            errorBin.textContent = "x debe ser un entero entre 0 y n.";
            return;
        }

        const probX = pmfBinomial(n, p, x);
        if (probX === null) {
            errorBin.textContent = "No se pudo calcular la probabilidad binomial.";
            return;
        }

        const ex = n * p;
        const varx = n * p * (1 - p);

        let html = "";
        html += `<p>X ~ Bin(n = ${n}, p = ${p})</p>`;
        html += `<p>P(X = ${x}) = C(${n}, ${x}) p^${x} (1 - p)^{${n - x}} = <strong>${probX.toFixed(6)}</strong></p>`;
        html += `<p>E(X) = np = <strong>${ex.toFixed(6)}</strong></p>`;
        html += `<p>Var(X) = np(1 - p) = <strong>${varx.toFixed(6)}</strong></p>`;

        salidaBin.innerHTML = html;
    });
});
