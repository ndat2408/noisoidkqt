
// ==========================================
// 1. CẤU HÌNH GOOGLE SHEETS
// ==========================================

const SHEET_ID = "1Jzp33XnAJ9WTwOQYtl5J_bXUwsddGsqtuuOmseo8Z_4";

const devices = [
    { id: "dd1", gid: "122195896" },
    { id: "dd2", gid: "740021440" },
    { id: "dd3", gid: "315400767" },
];


// ==========================================
// 2. CHUYỂN CSV THÀNH MẢNG 2 CHIỀU
// ==========================================

function parseCSV(text) {
    const rows = [];
    let row = [];
    let cell = "";
    let quoted = false;

    for (let i = 0; i < text.length; i++) {
        const char = text[i];

        if (char === '"') {
            if (quoted && text[i + 1] === '"') {
                cell += '"';
                i++;
            } else {
                quoted = !quoted;
            }
        } 
        else if (char === "," && !quoted) {
            row.push(cell.trim());
            cell = "";
        } 
        else if ((char === "\n" || char === "\r") && !quoted) {
            if (char === "\r" && text[i + 1] === "\n") i++;

            row.push(cell.trim());

            if (row.some(value => value !== "")) {
                rows.push(row);
            }

            row = [];
            cell = "";
        } 
        else {
            cell += char;
        }
    }

    row.push(cell.trim());

    if (row.some(value => value !== "")) {
        rows.push(row);
    }

    return rows;
}


// ==========================================
// 3. TẢI DỮ LIỆU CỦA MỘT DÂY SOI
// ==========================================

async function loadDevice(device) {
    const prefix = device.id;

    const tbody = document.getElementById(`${prefix}-history`);

    try {
        const url =
            `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&gid=${device.gid}`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Không tải được dữ liệu");
        }

        const csv = await response.text();
        const rows = parseCSV(csv);


        // ----------------------------------
        // THÔNG TIN THIẾT BỊ
        // ----------------------------------

        document.getElementById(`${prefix}-model`).textContent =
            rows[2]?.[2] || "";

        document.getElementById(`${prefix}-seri`).textContent =
            rows[3]?.[2] || "";

        document.getElementById(`${prefix}-nam`).textContent =
            rows[4]?.[2] || "";


        // ----------------------------------
        // LỊCH SỬ SỬA CHỮA
        // ----------------------------------

        tbody.innerHTML = "";

        for (let i = 6; i < rows.length; i++) {

            const tr = document.createElement("tr");

            for (let j = 0; j < 6; j++) {

                const td = document.createElement("td");

                td.textContent = rows[i][j] || "";

                tr.appendChild(td);
            }

            if (tr.textContent.trim() !== "") {
                tbody.appendChild(tr);
            }
        }

        if (tbody.children.length === 0) {
            tbody.innerHTML =
                '<tr><td colspan="6">Chưa có lịch sử sửa chữa</td></tr>';
        }

    } catch (error) {

        if (tbody) {
            tbody.innerHTML =
                `<tr><td colspan="6">Không tải được dữ liệu</td></tr>`;
        }

        console.error(`Lỗi ${device.id}:`, error);
    }
}


// ==========================================
// 4. TẢI TẤT CẢ DÂY SOI
// ==========================================

async function loadAllDevices() {
    await Promise.all(
        devices.map(device => loadDevice(device))
    );
}


// ==========================================
// 5. KHỞI CHẠY
// ==========================================

loadAllDevices();


document.querySelectorAll(".daday h2").forEach(title => {
    title.addEventListener("click", function () {

        const device = this.closest(".daday");
        const details = device.querySelectorAll(".chitiet");

        details.forEach(item => {
            item.classList.toggle("active");
        });

        device.classList.toggle("open");
    });
});