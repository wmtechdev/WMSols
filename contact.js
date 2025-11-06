document.addEventListener("DOMContentLoaded", () => {
  // --- Re-used Elements ---
  const header = document.getElementById("main-header");
  const mobileMenuButton = document.getElementById("mobile-menu-button");
  const mobileMenu = document.getElementById("mobile-menu");
  const fadeElements = document.querySelectorAll(".fade-in");

  const contactModal = document.getElementById("contact-modal");
  const modalContent = document.getElementById("modal-content");
  const openModalButtons = document.querySelectorAll(
    '[id$="-open-contact-modal"]'
  );
  const closeModalButton = document.getElementById("close-modal");

  const MESSAGE_BOX = document.getElementById("message-box");
  const MESSAGE_TEXT = document.getElementById("message-text");

  // --- NEW/MODIFIED: Form Elements ---
  // Target both the page form and the modal form
  const pageContactForm = document.getElementById("page-contact-form");
  const modalContactForm = document.getElementById("modal-contact-form");
  const contactForms = [pageContactForm, modalContactForm].filter(Boolean); // Filter out null/undefined

  // --- NEW: Project Page Elements (Only exist on projects.html) ---
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");
  const noProjectsMessage = document.getElementById("no-projects-message");

  // --- Utility Functions (Re-used) ---
  function showMessage(message, type = "success") {
    MESSAGE_TEXT.textContent = message;
    MESSAGE_BOX.classList.remove("bg-green-500", "bg-red-500");
    MESSAGE_BOX.classList.add(
      type === "success" ? "bg-green-500" : "bg-red-500"
    );
    MESSAGE_BOX.classList.remove("translate-x-full");
    setTimeout(() => {
      MESSAGE_BOX.classList.add("translate-x-full");
    }, 4000);
  }

  /**
   * Validates a specific form and sets the state of its submit button.
   * @param {HTMLFormElement} formElement - The form to validate.
   */
  function validateForm(formElement) {
    if (!formElement) return;

    const submitButton = formElement.querySelector('[type="submit"]');
    const formInputs = formElement.querySelectorAll(
      'input:not([type="hidden"]), select, textarea'
    );

    let isValid = true;
    formInputs.forEach((input) => {
      if (input.hasAttribute("required") && !input.value.trim()) {
        isValid = false;
      }
      if (
        input.type === "email" &&
        input.value &&
        !/\S+@\S+\.\S+/.test(input.value)
      ) {
        isValid = false;
      }
      if (input.tagName === "SELECT" && input.value === "") {
        isValid = false;
      }
    });
    if (submitButton) {
      submitButton.disabled = !isValid;
    }
  }

  /**
   * Handles the submission logic for a contact form.
   * @param {Event} e - The form submit event.
   * @param {HTMLFormElement} formElement - The form being submitted.
   */
  async function handleFormSubmit(e, formElement) {
    e.preventDefault();

    const submitButton = formElement.querySelector('[type="submit"]');
    const submitText = formElement.querySelector('[id$="-submit-text"]');
    const loadingSpinner = formElement.querySelector(
      '[id$="-loading-spinner"]'
    );

    if (submitButton.disabled) return;

    submitText.textContent = "Sending...";
    loadingSpinner.classList.remove("hidden");
    submitButton.disabled = true;

    const formData = new FormData(formElement);
    const object = {};
    formData.forEach((value, key) => {
      object[key] = value;
    });
    const json = JSON.stringify(object);

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: json,
      });

      const result = await response.json();

      if (response.status === 200 && result.success) {
        showMessage(
          "Thank you! Your request has been sent successfully. We'll be in touch soon.",
          "success"
        );
        // Only close the modal if the modal form was submitted
        if (formElement === modalContactForm) {
          closeModal();
        } else {
          // Otherwise, just reset the form
          formElement.reset();
        }
      } else {
        console.error("Web3Forms error:", result);
        showMessage(
          "Submission failed. Please try again or contact us directly.",
          "error"
        );
      }
    } catch (error) {
      console.error("Fetch error:", error);
      showMessage(
        "A network error occurred. Please check your connection.",
        "error"
      );
    } finally {
      submitText.textContent = "Send Request";
      loadingSpinner.classList.add("hidden");
      validateForm(formElement);
    }
  }

  // --- Dark Mode Logic (Re-used) ---
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const storedTheme = localStorage.getItem("theme");

  const darkModeToggle = document.getElementById("dark-mode-toggle");
  const sunIcon = document.getElementById("sun-icon");
  const moonIcon = document.getElementById("moon-icon");

  if (storedTheme === "dark" || (!storedTheme && prefersDark)) {
    document.documentElement.classList.add("dark");
    if (sunIcon && moonIcon) {
      sunIcon.classList.add("hidden");
      moonIcon.classList.remove("hidden");
    }
  } else {
    if (sunIcon && moonIcon) {
      sunIcon.classList.remove("hidden");
      moonIcon.classList.add("hidden");
    }
  }

  if (darkModeToggle) {
    darkModeToggle.addEventListener("click", () => {
      if (document.documentElement.classList.contains("dark")) {
        document.documentElement.classList.remove("dark");
        localStorage.setItem("theme", "light");
        sunIcon.classList.remove("hidden");
        moonIcon.classList.add("hidden");
      } else {
        document.documentElement.classList.add("dark");
        localStorage.setItem("theme", "dark");
        sunIcon.classList.add("hidden");
        moonIcon.classList.remove("hidden");
      }
    });
  }

  // --- Sticky Navbar Logic (Re-used) ---
  const handleScroll = () => {
    if (header) {
      if (window.scrollY > 50) {
        header.classList.add("header-sticky");
      } else {
        header.classList.remove("header-sticky");
      }
    }
  };
  window.addEventListener("scroll", handleScroll);
  handleScroll();

  // --- Mobile Menu Toggle (Re-used) ---
  if (mobileMenuButton) {
    mobileMenuButton.addEventListener("click", () => {
      const isExpanded =
        mobileMenuButton.getAttribute("aria-expanded") === "true";
      mobileMenuButton.setAttribute("aria-expanded", !isExpanded);
      mobileMenu.classList.toggle("hidden");
    });
  }

  if (mobileMenu) {
    mobileMenu.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("click", () => {
        if (el.tagName === "A" || el.id === "mobile-open-contact-modal") {
          mobileMenu.classList.add("hidden");
          mobileMenuButton.setAttribute("aria-expanded", "false");
        }
      });
    });
  }

  // --- Scroll-In (Fade-In) Effect (Re-used) ---
  const observerOptions = {
    root: null,
    rootMargin: "0px",
    threshold: 0.1,
  };

  const observerCallback = (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  };

  const intersectionObserver = new IntersectionObserver(
    observerCallback,
    observerOptions
  );

  fadeElements.forEach((el) => {
    intersectionObserver.observe(el);
  });

  // --- Modal Open/Close Logic (Re-used) ---
  const openModal = () => {
    if (!contactModal) return;
    contactModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    setTimeout(() => {
      contactModal.classList.add("opacity-100");
      modalContent.classList.remove("scale-95", "opacity-0");
      modalContent.classList.add("scale-100", "opacity-100");
    }, 10);
    // Validate the modal form on open
    if (modalContactForm) {
      validateForm(modalContactForm);
    }
  };

  const closeModal = () => {
    if (!contactModal) return;
    contactModal.classList.remove("opacity-100");
    modalContent.classList.remove("scale-100", "opacity-100");
    modalContent.classList.add("scale-95", "opacity-0");
    document.body.style.overflow = "auto";
    setTimeout(() => {
      contactModal.classList.add("hidden");
      if (modalContactForm) {
        modalContactForm.reset();
        validateForm(modalContactForm);
      }
    }, 300);
  };

  openModalButtons.forEach((button) =>
    button.addEventListener("click", openModal)
  );
  if (closeModalButton) {
    closeModalButton.addEventListener("click", closeModal);
  }
  if (contactModal) {
    contactModal.addEventListener("click", (e) => {
      if (e.target === contactModal) {
        closeModal();
      }
    });
  }

  // --- Universal Form Handling ---

  contactForms.forEach((form) => {
    // 1. Add submit listener
    form.addEventListener("submit", (e) => handleFormSubmit(e, form));

    // 2. Add input listeners for validation
    const formInputs = form.querySelectorAll(
      'input:not([type="hidden"]), select, textarea'
    );
    formInputs.forEach((input) => {
      input.addEventListener("input", () => validateForm(form));
      if (input.tagName === "SELECT") {
        input.addEventListener("change", () => validateForm(form));
      }
    });

    // 3. Initial validation check
    validateForm(form);
  });

  // --- Project Filtering Logic (Only runs if filter buttons exist) ---

  if (filterButtons.length > 0) {
    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const filterValue = button.getAttribute("data-filter");

        // 1. Update active button state
        filterButtons.forEach((btn) => {
          btn.classList.remove(
            "bg-primary",
            "text-white",
            "hover:bg-primary-dark",
            "active"
          );
          btn.classList.add(
            "bg-gray-100",
            "text-gray-700",
            "dark:bg-gray-700",
            "dark:text-gray-200",
            "hover:bg-gray-200",
            "dark:hover:bg-gray-600"
          );
        });
        button.classList.add("active");
        button.classList.remove(
          "bg-gray-100",
          "text-gray-700",
          "dark:bg-gray-700",
          "dark:text-gray-200",
          "hover:bg-gray-200",
          "dark:hover:bg-gray-600"
        );
        button.classList.add(
          "bg-primary",
          "text-white",
          "hover:bg-primary-dark"
        );

        let visibleCount = 0;

        // 2. Filter the cards
        projectCards.forEach((card) => {
          const tags = card.getAttribute("data-tags");

          if (filterValue === "all" || tags.includes(filterValue)) {
            card.classList.remove("hidden");
            visibleCount++;
          } else {
            card.classList.add("hidden");
          }
        });

        // 3. Show/Hide "No Projects Found" message
        if (visibleCount === 0) {
          noProjectsMessage.classList.remove("hidden");
        } else {
          noProjectsMessage.classList.add("hidden");
        }

        // 4. Smooth scroll back to the grid (optional, but good UX)
        const projectsGrid = document.getElementById("projects-grid");
        if (projectsGrid) {
          projectsGrid.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
  }
});
