(function () {
  "use strict";

  // =========================================================================
  // CẤU HÌNH ĐỔ LEAD RIÊNG CHO KÊNH SPA GIA ĐÌNH & SPA DI ĐỘNG (TÁCH KHỎI BĐS)
  // 1) Dán URL Web App từ file google-apps-script-thu-lead-spa.gs vào biến dưới (1 lần duy nhất):
  // =========================================================================
  var SPA_GOOGLE_SHEET_WEBAPP_URL = "";
  var SPA_LEAD_EMAIL = "luuthimo9191@gmail.com";
  var FORMSUBMIT_ENDPOINT = "https://formsubmit.co/ajax/" + SPA_LEAD_EMAIL;
  var HOTLINE_DISPLAY = "0909 441 570";

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || "").trim());
  }

  function isValidPhone(phone) {
    var digits = String(phone || "").replace(/\D/g, "");
    return digits.length >= 9 && digits.length <= 12;
  }

  function showError(form, message) {
    var errBox = form.querySelector(".form-error");
    if (errBox) {
      errBox.textContent = message;
      errBox.style.display = "block";
    } else {
      alert(message);
    }
  }

  function clearError(form) {
    var errBox = form.querySelector(".form-error");
    if (errBox) {
      errBox.textContent = "";
      errBox.style.display = "none";
    }
  }

  function bindSpaForm(form) {
    if (!form || form.dataset.spaBound === "1") return;
    form.dataset.spaBound = "1";

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      clearError(form);

      var tenEl = form.querySelector('[name="ten"]');
      var sdtEl = form.querySelector('[name="sdt"]');
      var emailEl = form.querySelector('[name="email"]');
      var nhuCauEl = form.querySelector('[name="nhu_cau"]');
      var tinhTrangEl = form.querySelector('[name="tinh_trang"]');
      var khuVucEl = form.querySelector('[name="khu_vuc"]');
      var soNguoiEl = form.querySelector('[name="so_nguoi"]');
      var ghiChuEl = form.querySelector('[name="ghi_chu"]');
      var consentEl = form.querySelector('[name="dong_y_bao_mat"]');

      var ten = tenEl ? tenEl.value.trim() : "";
      var sdt = sdtEl ? sdtEl.value.trim() : "";
      var email = emailEl ? emailEl.value.trim() : "";
      var nhuCau = nhuCauEl ? nhuCauEl.value.trim() : (form.dataset.leadType || "Spa Gia Đình");
      var tinhTrang = tinhTrangEl ? tinhTrangEl.value.trim() : "";
      var khuVuc = khuVucEl ? khuVucEl.value.trim() : "";
      var soNguoi = soNguoiEl ? soNguoiEl.value.trim() : "";
      var ghiChu = ghiChuEl ? ghiChuEl.value.trim() : "";

      if (!ten) {
        showError(form, "Anh/chị vui lòng nhập Họ và tên để Mơ tiện xưng hô nhé.");
        if (tenEl) tenEl.focus();
        return;
      }
      if (!isValidPhone(sdt)) {
        showError(form, "Anh/chị vui lòng nhập đúng Số điện thoại hoặc Zalo (từ 9 đến 11 chữ số).");
        if (sdtEl) sdtEl.focus();
        return;
      }
      if (!isValidEmail(email)) {
        showError(form, "Anh/chị vui lòng nhập đúng địa chỉ Email để Mơ gửi cẩm nang & thông tin chi tiết nhé.");
        if (emailEl) emailEl.focus();
        return;
      }
      if (consentEl && !consentEl.checked) {
        showError(form, "Anh/chị vui lòng đánh dấu ô đồng ý Chính sách bảo mật dữ liệu cá nhân trước khi gửi.");
        consentEl.focus();
        return;
      }

      var btn = form.querySelector('button[type="submit"]');
      var oldBtnText = btn ? btn.textContent : "";
      if (btn) {
        btn.disabled = true;
        btn.textContent = "Đang gửi thông tin...";
      }

      var pageTitle = form.dataset.leadTitle || document.title;
      var formSource = form.dataset.leadSource || (window.location.href || pageTitle);
      var nowStr = new Date().toLocaleString("vi-VN");

      var payload = {
        thoi_gian: nowStr,
        ten: ten,
        sdt: sdt,
        email: email,
        loai_trang: form.dataset.leadType || "Spa Gia Đình",
        nhu_cau: nhuCau,
        tinh_trang: tinhTrang,
        khu_vuc: khuVuc,
        so_nguoi: soNguoi,
        ghi_chu: ghiChu,
        nguon: formSource
      };

      if (window.dataLayer) {
        window.dataLayer.push({
          event: "spa_lead_submit",
          lead_type: payload.loai_trang,
          nhu_cau: nhuCau
        });
      }

      var tasks = [];

      // 1) Gửi về Google Sheet Spa (nếu đã cấu hình URL Web App)
      if (SPA_GOOGLE_SHEET_WEBAPP_URL) {
        tasks.push(
          fetch(SPA_GOOGLE_SHEET_WEBAPP_URL, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify(payload)
          }).catch(function () {})
        );
      }

      // 2) Luôn gửi song song về Gmail chị Mơ qua FormSubmit
      tasks.push(
        fetch(FORMSUBMIT_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify({
            "Thời gian": nowStr,
            "Kênh": "Spa Gia Đình & Spa Di Động (Tách biệt BĐS)",
            "Trang đăng ký": payload.loai_trang,
            "Họ tên": ten,
            "SĐT / Zalo": sdt,
            "Email": email,
            "Nhu cầu": nhuCau,
            "Tình trạng đang gặp": tinhTrang || "(chưa chọn)",
            "Khu vực / Địa chỉ": khuVuc || "(chưa nhập)",
            "Số người dự kiến": soNguoi || "(không áp dụng)",
            "Ghi chú": ghiChu || "(không có)",
            "Nguồn trang": formSource,
            _subject: "🌸 Lead Spa mới (" + payload.loai_trang + "): " + ten + " — " + sdt,
            _template: "table",
            _captcha: "false"
          })
        }).catch(function () {})
      );

      Promise.all(tasks).finally(function () {
        try {
          sessionStorage.setItem("spa_popup_submitted_" + (document.body.dataset.popupKey || "spa"), "1");
        } catch (err) {}

        var successId = form.dataset.successTarget;
        var successBox = successId ? document.getElementById(successId) : form.parentElement.querySelector(".form-success");
        form.style.display = "none";

        if (successBox) {
          var summaryEl = successBox.querySelector(".success-summary");
          if (summaryEl) {
            summaryEl.innerHTML =
              "Cảm ơn <b>" + escapeHtml(ten) + "</b>! Mơ đã nhận thông tin của bạn qua số <b>" +
              escapeHtml(sdt) + "</b> và email <b>" + escapeHtml(email) +
              "</b>. Mơ sẽ liên hệ sớm hoặc bạn có thể gọi/nhắn Zalo trực tiếp <b>" + HOTLINE_DISPLAY + "</b> nhé.";
          }
          successBox.style.display = "block";
          successBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }

        if (btn) {
          btn.disabled = false;
          btn.textContent = oldBtnText;
        }
      });
    });
  }

  function initPopup() {
    var overlay = document.getElementById("spaPopupOverlay");
    if (!overlay) return;

    var popupKey = document.body.dataset.popupKey || "spa-default";
    var delayMs = parseInt(document.body.dataset.popupDelay || "12000", 10);
    var storageShownKey = "spa_popup_shown_" + popupKey;
    var storageDoneKey = "spa_popup_submitted_" + popupKey;

    function alreadyDismissedOrDone() {
      try {
        return sessionStorage.getItem(storageShownKey) === "1" || sessionStorage.getItem(storageDoneKey) === "1";
      } catch (e) {
        return false;
      }
    }

    function openPopup(manual) {
      if (!manual && alreadyDismissedOrDone()) return;
      overlay.classList.add("is-open");
      document.body.style.overflow = "hidden";
      if (!manual) {
        try { sessionStorage.setItem(storageShownKey, "1"); } catch (e) {}
      }
      var firstInput = overlay.querySelector('input[name="ten"]');
      if (firstInput) setTimeout(function () { firstInput.focus(); }, 120);
    }

    function closePopup() {
      overlay.classList.remove("is-open");
      document.body.style.overflow = "";
      try { sessionStorage.setItem(storageShownKey, "1"); } catch (e) {}
    }

    // Nút mở pop-up thủ công
    var triggers = document.querySelectorAll("[data-open-popup]");
    for (var i = 0; i < triggers.length; i++) {
      triggers[i].addEventListener("click", function (ev) {
        ev.preventDefault();
        openPopup(true);
      });
    }

    var closeBtn = overlay.querySelector(".spa-popup-close");
    if (closeBtn) closeBtn.addEventListener("click", closePopup);

    overlay.addEventListener("click", function (ev) {
      if (ev.target === overlay) closePopup();
    });

    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && overlay.classList.contains("is-open")) {
        closePopup();
      }
    });

    // Tự mở nhẹ nhàng sau số giây cài đặt (1 lần/phiên)
    if (delayMs > 0) {
      setTimeout(function () {
        openPopup(false);
      }, delayMs);
    }

    // Exit-intent trên máy tính (khi đưa chuột lên thanh địa chỉ)
    document.addEventListener("mouseout", function (ev) {
      if (!ev.relatedTarget && ev.clientY <= 10) {
        openPopup(false);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var forms = document.querySelectorAll("form.spa-lead-form");
    for (var i = 0; i < forms.length; i++) {
      bindSpaForm(forms[i]);
    }
    initPopup();
  });
})();
