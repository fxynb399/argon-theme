/* ==========================================================================
   Argon Modern UI Interactions
   - Event-delegated accordion toggle + keyboard accessibility for 3-level menu
   - rAF-throttled passive scroll state helper for glassmorphic navbar
   ========================================================================== */
(function () {
	"use strict";

	/**
	 * RequestAnimationFrame throttle helper for smooth scroll handlers.
	 */
	function rafThrottle(fn) {
		var ticking = false;
		return function () {
			var context = this;
			var args = arguments;
			if (ticking) {
				return;
			}
			ticking = true;
			window.requestAnimationFrame(function () {
				ticking = false;
				fn.apply(context, args);
			});
		};
	}

	window.argonRafThrottle = rafThrottle;

	/**
	 * Toggle a 3-level toolbar dropdown group without dismissing the parent menu.
	 */
	function toggleDropdownGroup(toggleEl, event) {
		if (event) {
			event.preventDefault();
			event.stopPropagation();
		}
		var group = toggleEl.closest(".dropdown-group");
		if (!group) {
			return;
		}
		var parentMenu = group.closest(".dropdown-menu");
		var willOpen = !group.classList.contains("open");

		// Accordion behavior: close sibling groups in the same dropdown menu.
		if (parentMenu && willOpen) {
			var openSiblings = parentMenu.querySelectorAll(".dropdown-group.open");
			for (var i = 0; i < openSiblings.length; i++) {
				if (openSiblings[i] !== group) {
					openSiblings[i].classList.remove("open");
					var siblingToggle = openSiblings[i].querySelector(".dropdown-group-toggle");
					if (siblingToggle) {
						siblingToggle.setAttribute("aria-expanded", "false");
					}
				}
			}
		}

		group.classList.toggle("open", willOpen);
		toggleEl.setAttribute("aria-expanded", willOpen ? "true" : "false");
	}

	/**
	 * Sync top-level dropdown toggle clicks (prevent navigation on parent toggles).
	 */
	document.addEventListener("click", function (event) {
		var groupToggle = event.target.closest(".dropdown-group-toggle");
		if (groupToggle) {
			toggleDropdownGroup(groupToggle, event);
			return;
		}

		var topDropdownToggle = event.target.closest("#navbar-main .nav-item.dropdown > a.nav-link[data-toggle='dropdown']");
		if (topDropdownToggle) {
			event.preventDefault();
		}
	});

	/**
	 * Keyboard accessibility (Enter / Space) for 3-level menu group toggles.
	 */
	document.addEventListener("keydown", function (event) {
		if (event.key !== "Enter" && event.key !== " ") {
			return;
		}
		var groupToggle = event.target.closest(".dropdown-group-toggle");
		if (groupToggle) {
			toggleDropdownGroup(groupToggle, event);
		}
	});

	/**
	 * Track page scroll state with rAF throttling for glassmorphic navbar polish.
	 */
	function updateScrolledClass() {
		var scrolled = (window.pageYOffset || document.documentElement.scrollTop || 0) > 16;
		document.documentElement.classList.toggle("argon-scrolled", scrolled);
	}

	var throttledScrollUpdate = rafThrottle(updateScrolledClass);
	window.addEventListener("scroll", throttledScrollUpdate, { passive: true });

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", updateScrolledClass);
	} else {
		updateScrolledClass();
	}
})();
