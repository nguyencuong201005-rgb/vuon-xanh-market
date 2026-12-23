
import { db } from "./firebase-config.js";
import {
    collection,
    getDocs,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// Danh sách sản phẩm lấy từ Firebase
let products = [];

let cart = [];

function money(number) {
    return Number(number || 0).toLocaleString("vi-VN") + "đ";
}

// Lấy sản phẩm từ Firestore
async function loadProducts() {
    const container = document.getElementById("product-list");

    container.innerHTML = "<p>Đang tải sản phẩm...</p>";

    try {
        const querySnapshot = await getDocs(collection(db, "products"));

        products = querySnapshot.docs.map(document => {
            const data = document.data();

            return {
                id: document.id,
                name: data.name || "Sản phẩm chưa có tên",
                unit: data.unit || "",
                price: Number(data.price || 0),
                old: Number(data.old || 0),
                category: data.category || "Khác",
                image: data.image || "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500",
                tag: data.tag || "",
                desc: data.desc || ""
            };
        });

        renderProducts();
        renderCart();

    } catch (error) {
        console.error("Lỗi tải sản phẩm:", error);

        container.innerHTML =
            "<p>Không tải được sản phẩm. Hãy kiểm tra kết nối Firebase và quyền Firestore.</p>";
    }
}

// Hiển thị sản phẩm
function renderProducts() {
    const searchInput = document.getElementById("search");
    const categoryInput = document.getElementById("category");

    const keyword = searchInput.value.toLowerCase();
    const category = categoryInput.value;

    const filtered = products.filter(product => {
        return product.name.toLowerCase().includes(keyword) &&
            (category === "Tất cả" || product.category === category);
    });

    const container = document.getElementById("product-list");

    if (filtered.length === 0) {
        container.innerHTML = "<p>Không tìm thấy sản phẩm.</p>";
        return;
    }

    container.innerHTML = filtered.map(product => `
        <div class="product-card">
            <img src="${product.image}" alt="${product.name}">
            <h3>${product.name}</h3>
            <p>${product.unit}</p>
            <p>${product.category}</p>
            <p class="price">${money(product.price)}</p>
            ${product.old ? `<p>Giá cũ: ${money(product.old)}</p>` : ""}
            ${product.tag ? `<p>${product.tag}</p>` : ""}
            <button onclick="addToCart('${product.id}')">
                + Thêm vào giỏ
            </button>
        </div>
    `).join("");
}

// Thêm sản phẩm vào giỏ
function addToCart(id) {
    const item = cart.find(product => product.id === id);

    if (item) {
        item.quantity++;
    } else {
        cart.push({
            id: id,
            quantity: 1
        });
    }

    renderCart();
}

// Hiển thị giỏ hàng
function renderCart() {
    const container = document.getElementById("cart-items");

    let total = 0;
    let count = 0;

    container.innerHTML = cart.map(item => {
        const product = products.find(p => p.id === item.id);

        if (!product) return "";

        const subtotal = product.price * item.quantity;

        total += subtotal;
        count += item.quantity;

        return `
            <div class="cart-row">
                <div>
                    <b>${product.name}</b>
                    <p>${money(product.price)} x ${item.quantity}</p>
                    <button onclick="changeQuantity('${item.id}', -1)">-</button>
                    <button onclick="changeQuantity('${item.id}', 1)">+</button>
                </div>
                <b>${money(subtotal)}</b>
            </div>
        `;
    }).join("");

    document.getElementById("cart-count").textContent = count;
    document.getElementById("cart-total").textContent = money(total);
}

// Tăng giảm số lượng
function changeQuantity(id, amount) {
    const item = cart.find(product => product.id === id);

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        cart = cart.filter(product => product.id !== id);
    }

    renderCart();
}

// Đóng mở giỏ hàng
function toggleCart() {
    const panel = document.getElementById("cart-panel");

    panel.style.display =
        panel.style.display === "block" ? "none" : "block";
}
function openAddressModal(placeOrderAfterSave = false) {
    const oldModal = document.getElementById("address-modal");
    if (oldModal) oldModal.remove();

    const saved = JSON.parse(
        localStorage.getItem("deliveryAddress") || "null"
    ) || {};
    const wardAreas = {
    "Khu vực Hải Phòng cũ": [
        "Thủy Nguyên", "Thiên Hương", "Hòa Bình", "Nam Triệu",
        "Bạch Đằng", "Lưu Kiếm", "Lê Ích Mộc",
        "Hồng Bàng", "Hồng An", "Ngô Quyền", "Gia Viên",
        "Lê Chân", "An Biên", "Hải An", "Đông Hải",
        "Kiến An", "Phù Liễn", "Nam Đồ Sơn", "Đồ Sơn",
        "Hưng Đạo", "Dương Kinh", "An Dương", "An Hải",
        "An Phong", "An Hưng", "An Khánh", "An Quang",
        "An Trường", "An Lão", "Kiến Thụy", "Kiến Minh",
        "Kiến Hải", "Kiến Hưng", "Nghi Dương", "Quyết Thắng",
        "Tiên Lãng", "Tân Minh", "Tiên Minh", "Chấn Hưng",
        "Hùng Thắng", "Vĩnh Bảo", "Nguyễn Bỉnh Khiêm",
        "Vĩnh Am", "Vĩnh Hải", "Vĩnh Hòa", "Vĩnh Thịnh",
        "Vĩnh Thuận", "Việt Khê"
    ],

    "Khu vực Hải Dương cũ": [
        "Hải Dương", "Lê Thanh Nghị", "Việt Hòa",
        "Thành Đông", "Nam Đồng", "Tân Hưng", "Thạch Khôi",
        "Tứ Minh", "Ái Quốc", "Chu Văn An", "Chí Linh",
        "Trần Hưng Đạo", "Nguyễn Trãi", "Trần Nhân Tông",
        "Lê Đại Hành", "Kinh Môn", "Nguyễn Đại Năng",
        "Trần Liễu", "Bắc An Phụ", "Phạm Sư Mạnh",
        "Nhị Chiểu", "Nam An Phụ", "Nam Sách", "Thái Tân",
        "Trần Phú", "Hợp Tiến", "An Phú", "Thanh Hà",
        "Hà Tây", "Hà Bắc", "Hà Nam", "Hà Đông",
        "Mao Điền", "Cẩm Giàng", "Cẩm Giang", "Tuệ Tĩnh",
        "Kẻ Sặt", "Bình Giang", "Đường An", "Thượng Hồng",
        "Gia Lộc", "Yết Kiêu", "Gia Phúc", "Trường Tân",
        "Tứ Kỳ", "Tân Kỳ", "Đại Sơn", "Chí Minh",
        "Lạc Phượng", "Nguyên Giáp", "Ninh Giang",
        "Vĩnh Lại", "Khúc Thừa Dụ", "Tân An", "Hồng Châu",
        "Thanh Miện", "Bắc Thanh Miện", "Hải Hưng",
        "Nguyễn Lương Bằng", "Nam Thanh Miện",
        "Phú Thái", "Lai Khê", "An Thành", "Kim Thành"
    ],

    "Đặc khu": [
        "Cát Hải", "Bạch Long Vĩ"
    ]
};

    const modal = document.createElement("div");
    modal.id = "address-modal";

    modal.innerHTML = `
        <div style="
            position:fixed;inset:0;background:rgba(0,0,0,.5);
            z-index:10000;display:flex;justify-content:center;
            align-items:center;padding:15px;
        ">
            <div style="
                width:100%;max-width:450px;background:#f2f5f9;
                border-radius:12px;overflow:hidden;
                max-height:90vh;overflow-y:auto;
            ">
                <div style="
                    background:white;padding:17px;text-align:center;
                    font-weight:bold;position:relative;
                ">
                    Địa chỉ nhận hàng
                    <button type="button" id="close-address"
                        style="position:absolute;right:15px;top:10px;
                        border:0;background:none;font-size:24px;cursor:pointer">
                        ×
                    </button>
                </div>

                <div style="padding:15px">
                    <p style="color:#666;font-size:14px">
                        Nhập thông tin để Vườn Xanh Market giao hàng chính xác.
                    </p>

                    <form id="address-form">
                        <label>Tỉnh/Thành phố *</label>
                        <label>Tỉnh/Thành phố *</label>
                        <label>Tỉnh/Thành phố *</label>
                    <input name="city" id="city-select" required readonly
                        value="${saved.city || "Thành phố Hải Phòng"}"
                        placeholder="Chọn tỉnh/thành phố"
                        style="width:100%;padding:13px;margin:7px 0 13px;
                        border:1px solid #ddd;border-radius:8px;
                        box-sizing:border-box;background:white;cursor:pointer">

                        <label>Phường/Xã *</label>
                        <label>Phường/Xã *</label>
                        <input name="ward" id="ward-select" required readonly
                            value="${saved.ward || ""}"
                            placeholder="Chọn phường/xã"
                            style="width:100%;padding:13px;margin:7px 0 13px;
                            border:1px solid #ddd;border-radius:8px;
                            box-sizing:border-box;background:white;cursor:pointer">

                        <label>Số nhà, tên đường *</label>
                        <input name="street" required
                            placeholder="Nhập số nhà, tên đường"
                            style="width:100%;padding:13px;margin:7px 0 13px;
                            border:1px solid #ddd;border-radius:8px;
                            box-sizing:border-box">

                        <div style="background:white;padding:12px;border-radius:8px">
                            <label>Người nhận hàng *</label>
                            <input name="customerName" required
                                placeholder="Họ và tên người nhận"
                                style="width:100%;padding:12px;margin:7px 0 12px;
                                border:1px solid #ddd;border-radius:8px;
                                box-sizing:border-box">

                            <label>Số điện thoại *</label>
                            <input name="phone" required type="tel"
                                pattern="[0-9]{10,11}"
                                placeholder="Nhập số điện thoại"
                                style="width:100%;padding:12px;margin:7px 0;
                                border:1px solid #ddd;border-radius:8px;
                                box-sizing:border-box">
                        </div>

                        <button type="submit" style="
                            width:100%;padding:14px;margin-top:18px;
                            background:#07833c;color:white;border:0;
                            border-radius:9px;font-size:16px;
                            font-weight:bold;cursor:pointer">
                            TIẾP TỤC
                        </button>
                    </form>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    // Bảng chọn tỉnh và phường xã
const cityInput = modal.querySelector("#city-select");
const wardInput = modal.querySelector("#ward-select");

const picker = document.createElement("div");

picker.style.cssText = `
    position:fixed;
    inset:0;
    z-index:10002;
    background:rgba(0,0,0,.45);
    display:none;
    justify-content:center;
    align-items:center;
    padding:15px;
`;

modal.appendChild(picker);

function showAddressPicker(type) {
    picker.style.display = "flex";

    const isCity = type === "city";
    const areaNames = Object.keys(wardAreas);

    picker.innerHTML = `
        <div style="
            width:100%;max-width:450px;height:85vh;
            background:white;border-radius:12px;
            display:flex;flex-direction:column;overflow:hidden;
        ">
            <div style="
                padding:18px;text-align:center;
                font-weight:bold;border-bottom:1px solid #eee;
                position:relative;
            ">
                ${isCity ? "Chọn Tỉnh/Thành phố" : "Thành phố Hải Phòng"}

                <button id="picker-close" type="button"
                    style="position:absolute;right:15px;top:10px;
                    border:0;background:none;font-size:23px">
                    ×
                </button>
            </div>

            <div style="padding:12px 15px;color:#777;font-size:14px">
                Chọn địa chỉ giao hàng chính xác.
            </div>

            ${isCity ? "" : `
                <select id="area-select" style="
                    margin:0 15px 10px;padding:13px;
                    border:1px solid #ddd;border-radius:8px;
                    background:white">
                    <option value="">Chọn khu vực</option>
                    ${areaNames.map(area =>
                        `<option value="${area}">${area}</option>`
                    ).join("")}
                </select>
            `}

            <input id="address-search"
                placeholder="⌕ Tìm nhanh ${isCity ? "Tỉnh/Thành phố" : "Phường/Xã"}"
                style="margin:0 15px 10px;padding:13px;
                border:1px solid #ddd;border-radius:8px">

            <div id="address-options"
                style="overflow-y:auto;padding:0 15px;flex:1">
            </div>
        </div>
    `;

    const options = picker.querySelector("#address-options");
    const search = picker.querySelector("#address-search");
    const areaSelect = picker.querySelector("#area-select");

    function renderOptions() {
        const keyword = search.value.trim().toLowerCase();

        let list = [];

        if (isCity) {
            list = ["Thành phố Hải Phòng"];
        } else if (areaSelect.value) {
            list = wardAreas[areaSelect.value] || [];
        }

        list = list.filter(name =>
            name.toLowerCase().includes(keyword)
        );

        options.innerHTML = "";

        if (!list.length) {
            options.innerHTML = `
                <p style="text-align:center;color:#888;padding:20px">
                    ${areaSelect && !areaSelect.value
                        ? "Vui lòng chọn khu vực trước."
                        : "Không tìm thấy địa chỉ."}
                </p>
            `;
            return;
        }

        list.forEach(name => {
            const item = document.createElement("div");

            item.textContent = name;
            item.style.cssText = `
                padding:17px 10px;
                border-bottom:1px solid #eee;
                cursor:pointer;
            `;

            item.onclick = () => {
                if (isCity) {
                    cityInput.value = name;
                    wardInput.value = "";
                } else {
                    wardInput.value = name;
                }

                picker.style.display = "none";
            };

            options.appendChild(item);
        });
    }

    search.addEventListener("input", renderOptions);

    if (areaSelect) {
        areaSelect.addEventListener("change", () => {
            search.value = "";
            renderOptions();
        });
    }

    picker.querySelector("#picker-close").onclick = () => {
        picker.style.display = "none";
    };

    renderOptions();
}

cityInput.addEventListener("click", () => {
    showAddressPicker("city");
});

wardInput.addEventListener("click", () => {
    if (!cityInput.value) {
        alert("Vui lòng chọn tỉnh/thành phố trước!");
        return;
    }

    showAddressPicker("ward");
});

// Xử lý lưu địa chỉ giao hàng
const form = document.getElementById("address-form");

if (saved.street) form.elements.street.value = saved.street;
if (saved.customerName) form.elements.customerName.value = saved.customerName;
if (saved.phone) form.elements.phone.value = saved.phone;

document.getElementById("close-address").onclick = () => {
    modal.remove();
};

form.onsubmit = function(event) {
    event.preventDefault();

    const data = new FormData(form);

    const addressInfo = {
        city: data.get("city").trim(),
        ward: data.get("ward").trim(),
        street: data.get("street").trim(),
        customerName: data.get("customerName").trim(),
        phone: data.get("phone").trim()
    };

    addressInfo.address =
        addressInfo.street + ", " +
        addressInfo.ward + ", " +
        addressInfo.city;

    localStorage.setItem(
        "deliveryAddress",
        JSON.stringify(addressInfo)
    );

    modal.remove();

    alert("Đã lưu địa chỉ giao hàng!");

    if (placeOrderAfterSave) {
        checkout();
    }
};

// Đóng hàm openAddressModal
}

// Đặt hàng
function checkout() {
    if (cart.length === 0) {
        alert("Giỏ hàng đang trống!");
        return;
    }

    const addressInfo = JSON.parse(
        localStorage.getItem("deliveryAddress") || "null"
    );

    if (!addressInfo) {
        openAddressModal(true);
        return;
    }

    try {
        const orderItems = cart.map(item => {
            const product = products.find(p => p.id === item.id);

            if (!product) {
                throw new Error("Không tìm thấy sản phẩm!");
            }

            return {
                id: item.id,
                name: product.name,
                price: product.price,
                quantity: item.quantity
            };
        });

        const orderTotal = orderItems.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        );

        addDoc(collection(db, "orders"), {
            customerName: addressInfo.customerName,
            phone: addressInfo.phone,
            address: addressInfo.address,
            note: "",
            items: orderItems,
            total: orderTotal,
            status: "pending",
            createdAt: serverTimestamp()
        }).then(orderRef => {
            cart = [];
            renderCart();

            alert(
                "ĐẶT HÀNG THÀNH CÔNG!\n" +
                "Mã đơn hàng: " + orderRef.id
            );
        }).catch(error => {
            console.error(error);
            alert("Không thể lưu đơn hàng. Hãy kiểm tra Firebase!");
        });

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}
    

// Cho phép các nút onclick trong HTML gọi được hàm
window.renderProducts = renderProducts;
window.addToCart = addToCart;
window.changeQuantity = changeQuantity;
window.toggleCart = toggleCart;
window.checkout = checkout;
window.openAddressModal = openAddressModal;

// Tự động hiển thị bảng địa chỉ khi khách mở website
window.addEventListener("load", function() {
    const savedAddress = localStorage.getItem("deliveryAddress");

    if (!savedAddress) {
        openAddressModal();
    }
});

// Khởi động website
loadProducts();

window.selectCategory = function(category, button) {
    document.getElementById("category").value = category;

    document.querySelectorAll(".category-card").forEach(item => {
        item.classList.remove("active");
    });

    button.classList.add("active");

    renderProducts();

    document.getElementById("products").scrollIntoView({
        behavior: "smooth"
    });
};
