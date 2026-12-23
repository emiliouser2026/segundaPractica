const SUPABASE_URL = "https://yszivttornqvhmfqywpp.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_nEYXgzl7jiw7OQEnFP8L_w_uW9zGaB1";

const leadForm = document.querySelector("#lead-form");
const leadMessage = document.querySelector("#lead-message");

function firstValue(row, keys) {
  for (const key of keys) {
    const value = row[key];
    if (value !== undefined && value !== null && value !== "") return value;
  }
  return null;
}

function mapProperty(row) {
  const title = firstValue(row, ["nombre", "titulo", "title", "name"]);
  const location = firstValue(row, ["ubicacion", "zona", "ciudad", "direccion", "location"]);
  const rawPrice = firstValue(row, ["precio", "price", "monto"]);
  const price = Number(String(rawPrice ?? "").replace(/[$,\s]/g, ""));
  if (!title || !location || !Number.isFinite(price) || price <= 0) return null;

  const rawOperation = String(firstValue(row, ["operacion", "tipo_operacion", "operation"]) || "Venta");
  const rawType = String(firstValue(row, ["tipo_inmueble", "categoria", "tipo", "property_type"]) || "Departamento");
  const type = /casa/i.test(rawType) ? "Casa" : /local/i.test(rawType) ? "Local" : "Departamento";

  return {
    n: String(title),
    z: String(location),
    o: /alquil/i.test(rawOperation) ? "Alquiler" : "Venta",
    t: type,
    p: price,
    h: Number(firstValue(row, ["dormitorios", "habitaciones", "dormitorios_count", "bedrooms"]) || 0),
    b: Number(firstValue(row, ["banos", "ba\u00f1os", "bathrooms"]) || 0),
    m: Number(firstValue(row, ["superficie", "metros_cuadrados", "m2", "area"]) || 0),
    a: String(firstValue(row, ["agente", "nombre_agente", "agent_name"]) || "Agente"),
  };
}

async function loadProperties() {
  const count = document.querySelector("#count");
  const emptyMessage = document.querySelector("#empty p");
  count.textContent = "Cargando propiedades...";

  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/Inmuebles?select=*`, {
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
      },
    });
    if (!response.ok) throw new Error(`Supabase returned ${response.status}`);

    const rows = await response.json();
    const properties = Array.isArray(rows) ? rows.map(mapProperty).filter(Boolean) : [];
    window.renderProperties(properties);
    if (properties.length === 0) {
      emptyMessage.textContent = rows.length
        ? "Las propiedades guardadas todavia no tienen todos los campos necesarios."
        : "Todavia no hay propiedades publicadas.";
    }
  } catch (error) {
    console.error("Could not load properties from Supabase:", error);
    count.textContent = "No se pudieron cargar las propiedades.";
    emptyMessage.textContent = "No se pudo conectar con la base de datos. Intenta recargar la pagina.";
  }
}

loadProperties();

leadForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!leadForm.reportValidity()) return;

  const submitButton = leadForm.querySelector('button[type="submit"]');
  const formData = new FormData(leadForm);
  const nombre = String(formData.get("nombre") || "").trim();
  const correo = String(formData.get("correo") || "").trim();

  submitButton.disabled = true;
  leadMessage.textContent = "Enviando tus datos...";
  leadMessage.classList.remove("error");

  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/leads`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({ nombre, correo }),
    });

    if (!response.ok) {
      const details = await response.text();
      console.error("Supabase lead insert failed:", response.status, details);
      throw new Error("No pudimos guardar tus datos. Intenta de nuevo.");
    }

    leadForm.reset();
    leadMessage.textContent = "\u00a1Listo! Nos pondremos en contacto contigo.";
  } catch (error) {
    leadMessage.textContent = error.message || "No hubo conexion. Intenta de nuevo.";
    leadMessage.classList.add("error");
  } finally {
    submitButton.disabled = false;
  }
});
