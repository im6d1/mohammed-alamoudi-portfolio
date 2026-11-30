/* =========================================================
   حركات وتفاعلات صفحة محمد العمودي
   مكتوبة بـ jQuery + JavaScript
   ========================================================= */

$(function () {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ---------- السنة في التذييل ---------- */
  $("#year").text(new Date().getFullYear());

  /* ---------- الوضع الفاتح والليلي ---------- */
  const $html = $("html");
  const $themeBtn = $("#themeToggle");

  function applyTheme(theme) {
    $html.attr({ "data-theme": theme, "data-bs-theme": theme });
    const dark = theme === "dark";
    $themeBtn
      .attr("aria-label", dark ? "التبديل للوضع الفاتح" : "التبديل للوضع الليلي")
      .attr("title", dark ? "الوضع الفاتح" : "الوضع الليلي")
      .find("i")
      .attr("class", dark ? "bi bi-sun" : "bi bi-moon-stars");
  }

  applyTheme($html.attr("data-theme") || "light");

  $themeBtn.on("click", function () {
    const next = $html.attr("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem("theme", next); } catch (e) { /* التخزين غير متاح */ }
    $themeBtn.addClass("spin");
    setTimeout(() => $themeBtn.removeClass("spin"), 500);
  });

  /* ---------- شريط التنقل: ظل بعد التمرير + إغلاق القائمة في الجوال ---------- */
  const $nav = $("#siteNav");

  function onScrollNav() {
    $nav.toggleClass("scrolled", $(window).scrollTop() > 10);
  }
  onScrollNav();
  $(window).on("scroll", onScrollNav);

  $("#navLinks a").on("click", function () {
    const menu = bootstrap.Collapse.getInstance(document.getElementById("navLinks"));
    if (menu) menu.hide();
  });

  /* ---------- تمييز رابط القسم اللي أنت فيه ---------- */
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        $(".site-nav .nav-link").each(function () {
          $(this).toggleClass("active", $(this).attr("href") === "#" + entry.target.id);
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  $("main section[id]").each(function () { sectionObserver.observe(this); });

  /* ---------- الظهور مع التمرير ---------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          $(entry.target).addClass("in");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );
  $(".reveal").each(function () { revealObserver.observe(this); });

  /* ---------- النبذة: الكلمات تنوّر وحدة وحدة مع التمرير ---------- */
  const litText = document.querySelector(".lit-text");
  const words = [];

  Array.from(litText.childNodes).forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part.trim()) {
          frag.append(part);
          return;
        }
        const span = document.createElement("span");
        span.className = "w";
        span.textContent = part;
        frag.append(span);
        words.push(span);
      });
      node.replaceWith(frag);
    } else if (node.nodeName === "EM") {
      node.classList.add("w");
      words.push(node);
    }
  });

  function lightWords() {
    const rect = litText.getBoundingClientRect();
    const vh = window.innerHeight;
    // يبدأ ينوّر لما يوصل النص لـ 85% من الشاشة، ويكمل لما يوصل 35%
    const progress = (vh * 0.85 - rect.top) / (rect.height + vh * 0.5);
    const count = Math.round(Math.min(Math.max(progress, 0), 1) * words.length);
    $(words).each(function (i) { $(this).toggleClass("on", i < count); });
  }

  if (reduceMotion) {
    $(words).addClass("on");
  } else {
    lightWords();
    $(window).on("scroll resize", lightWords);
  }

  /* ---------- الملصقات تتحرك مع الماوس (عمق) ---------- */
  const $stickers = $(".sticker");

  if (finePointer && !reduceMotion) {
    $(".hero")
      .on("mousemove", function (e) {
        if (window.innerWidth < 992) return;
        const x = e.clientX / window.innerWidth - 0.5;
        const y = e.clientY / window.innerHeight - 0.5;
        $stickers.each(function () {
          const depth = Number(this.style.getPropertyValue("--depth")) || 20;
          this.style.setProperty("--px", `${x * depth * -1.5}px`);
          this.style.setProperty("--py", `${y * depth * -1.5}px`);
        });
      })
      .on("mouseleave", function () {
        $stickers.each(function () {
          this.style.setProperty("--px", "0px");
          this.style.setProperty("--py", "0px");
        });
      });
  }

  /* ---------- البطاقات تميل مع الماوس ---------- */
  if (finePointer && !reduceMotion) {
    $(".tilt, .tool")
      .on("mousemove", function (e) {
        const $card = $(this);
        if (!$card.hasClass("in")) return;
        const r = this.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        $card.css({
          transition: "transform .15s ease-out, box-shadow .4s",
          transform: `perspective(900px) rotateX(${y * -7}deg) rotateY(${x * 7}deg) translateY(-6px) rotate(var(--r, 0deg))`,
        });
      })
      .on("mouseleave", function () {
        $(this).css({ transition: "transform .6s cubic-bezier(.2,.8,.2,1), box-shadow .4s", transform: "" });
      });
  }

  /* ---------- تصفية الأعمال حسب التخصص ---------- */
  const $filters = $(".filter");
  const $workItems = $(".work-item");

  $filters.on("click", function () {
    const cat = $(this).data("filter");
    $filters.removeClass("active");
    $(this).addClass("active");

    $workItems.each(function () {
      const $item = $(this);
      const show = cat === "all" || $item.data("cat") === cat;
      if (show) {
        $item.find(".reveal").addClass("in");
        $item.stop(true, true).fadeIn(300);
      } else {
        $item.stop(true, true).fadeOut(200);
      }
    });
  });

  /* ---------- نافذة تفاصيل العمل (Modal) ---------- */
  const workModal = new bootstrap.Modal(document.getElementById("workModal"));
  let currentWork = 0;

  // الأعمال الظاهرة حاليًا حسب التصفية
  const visibleWorks = () => $workItems.filter(function () { return $(this).css("display") !== "none"; });

  function fillModal($item) {
    const $fig = $item.find(".work");
    const title = $fig.find("figcaption strong").text();
    const cat = $fig.find("figcaption .chip").text();
    const desc = $item.data("desc") || "هنا يظهر وصف العمل: فكرته، والأدوات اللي استخدمتها، ودورك فيه.";

    $("#workModalTitle").text(title);
    $("#workModalCat").text(cat);
    $("#workModalDesc").text(desc);
    $("#workModalMedia").html($fig.find(".work-media").html());
  }

  function openWork(index) {
    const $list = visibleWorks();
    if (!$list.length) return;
    currentWork = (index + $list.length) % $list.length;
    fillModal($list.eq(currentWork));
  }

  $(".work")
    .on("click", function () {
      openWork(visibleWorks().index($(this).closest(".work-item")));
      workModal.show();
    })
    .on("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        $(this).trigger("click");
      }
    });

  $("#workNext").on("click", () => openWork(currentWork + 1));
  $("#workPrev").on("click", () => openWork(currentWork - 1));

  /* ---------- رسالة صغيرة أسفل الشاشة ---------- */
  const $toast = $("#toast");
  let toastTimer;

  function showToast(text) {
    $toast.text(text).addClass("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $toast.removeClass("show"), 2200);
  }

  /* ---------- نسخ الإيميل ---------- */
  const EMAIL = "unimohd2024@gmail.com";

  $("#copyEmail").on("click", async function () {
    try {
      await navigator.clipboard.writeText(EMAIL);
      showToast("تم نسخ الإيميل");
    } catch (e) {
      showToast(EMAIL);
    }
  });

  /* ---------- نموذج التواصل: تحقق فوري وأنت تكتب ---------- */
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const MSG_MAX = 1000;

  // قاعدة التحقق لكل خانة: ترجع رسالة الخطأ أو نص فاضي إذا الخانة سليمة
  const rules = {
    fName: (v) => {
      if (!v) return "اكتب اسمك.";
      if (v.length < 2) return "الاسم لازم يكون حرفين على الأقل.";
      if (/\d/.test(v)) return "الاسم ما يحتوي على أرقام.";
      return "";
    },
    fEmail: (v) => {
      if (!v) return "اكتب إيميلك عشان أقدر أرد عليك.";
      if (!EMAIL_RE.test(v)) return "الإيميل غير صحيح، مثال: name@example.com";
      return "";
    },
    fSubject: (v) => (v.length > 80 ? "الموضوع طويل، خله أقل من 80 حرف." : ""),
    fMsg: (v) => {
      if (!v) return "اكتب رسالتك.";
      if (v.length < 10) return `الرسالة قصيرة، باقي ${10 - v.length} أحرف على الأقل.`;
      return "";
    },
  };

  const touched = {};

  function validateField(id) {
    const $field = $("#" + id);
    const value = $.trim($field.val());
    const error = rules[id](value);
    const optionalEmpty = id === "fSubject" && !value;

    $("#" + id + "Error").text(error);
    $field
      .toggleClass("is-invalid", !!error)
      .toggleClass("is-valid", !error && !optionalEmpty)
      .attr("aria-invalid", !!error);
    return !error;
  }

  // يتحقق وأنت تكتب، بعد ما تبدأ بالخانة أو تطلع منها
  $.each(rules, function (id) {
    $("#" + id)
      .on("input", function () {
        touched[id] = true;
        validateField(id);
      })
      .on("blur", function () {
        if ($.trim($(this).val()) || touched[id]) validateField(id);
      });
  });

  // عداد أحرف الرسالة
  $("#fMsg").on("input", function () {
    const len = $(this).val().length;
    $("#msgCount").text(`${len} / ${MSG_MAX}`).toggleClass("near", len > MSG_MAX * 0.9);
  });

  $("#contactForm").on("submit", function (e) {
    e.preventDefault();

    let firstInvalid = null;
    $.each(rules, function (id) {
      if (!validateField(id) && !firstInvalid) firstInvalid = id;
    });

    if (firstInvalid) {
      $("#" + firstInvalid).trigger("focus");
      showToast("فيه خانات تحتاج تصحيح");
      return;
    }

    const name = $.trim($("#fName").val());
    const email = $.trim($("#fEmail").val());
    const subject = $.trim($("#fSubject").val()) || `رسالة من ${name}`;
    const body = `${$.trim($("#fMsg").val())}\n\n— ${name}\n${email}`;

    window.location.href =
      `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    showToast("جاري فتح برنامج الإيميل…");

    this.reset();
    $(this).find(".form-control").removeClass("is-valid is-invalid");
    $(this).find(".invalid-feedback").text("");
    $("#msgCount").text(`0 / ${MSG_MAX}`).removeClass("near");
  });
});
