(function () {
  document.body.classList.add("auth-pending");

  const { clearMessage, fetchAuthed, formatDateTime, getCurrentUser, getSession, onAuthStateChange, redirectToNoAccess, setMessage, signInWithSlack, signOut, statusClass } =
    window.appCommon;

  const state = {
    currentUser: null,
    rooms: [],
    availability: [],
    bookings: [],
  };

  const elements = {
    availabilityEnd: document.getElementById("availability-end"),
    availabilityForm: document.getElementById("availability-form"),
    availabilityResetButton: document.getElementById("availability-reset-button"),
    availabilityResults: document.getElementById("availability-results"),
    availabilityStart: document.getElementById("availability-start"),
    bookingEndTime: document.getElementById("employee-booking-end-time"),
    bookingForm: document.getElementById("employee-booking-form"),
    bookingFormTitle: document.getElementById("employee-booking-form-title"),
    bookingId: document.getElementById("employee-booking-id"),
    bookingResetButton: document.getElementById("employee-booking-reset-button"),
    bookingRoomId: document.getElementById("employee-booking-room-id"),
    bookingStartTime: document.getElementById("employee-booking-start-time"),
    dashboard: document.getElementById("employee-dashboard"),
    logoutButton: document.getElementById("employee-logout-button"),
    message: document.getElementById("employee-message"),
    myBookingsList: document.getElementById("my-bookings-list"),
    userEmail: document.getElementById("employee-email"),
    userName: document.getElementById("employee-name"),
    userId: document.getElementById("employee-user-id"),
    statAvailability: document.getElementById("employee-stat-availability"),
    statBookings: document.getElementById("employee-stat-bookings"),
    statRooms: document.getElementById("employee-stat-rooms"),
  };

  const toLocalInputValue = (value) => {
    if (!value) {
      return "";
    }

    const date = new Date(value);
    const offset = date.getTimezoneOffset();
    const local = new Date(date.getTime() - offset * 60000);
    return local.toISOString().slice(0, 16);
  };

  const resetBookingForm = () => {
    elements.bookingForm.reset();
    elements.bookingId.value = "";
    elements.bookingFormTitle.textContent = "Edit my booking";
  };

  const renderRoomOptions = () => {
    elements.bookingRoomId.innerHTML = state.rooms
      .map((room) => `<option value="${room.id}">${room.name}</option>`)
      .join("");
    if (elements.statRooms) {
      elements.statRooms.textContent = String(state.rooms.length);
    }
  };

  const renderAvailability = () => {
    if (state.availability.length === 0) {
      elements.availabilityResults.innerHTML =
        '<div class="empty-state">Pick a time range to view rooms.</div>';
      if (elements.statAvailability) {
        elements.statAvailability.textContent = "0";
      }
      return;
    }

    const availableCount = state.availability.filter((room) => room.is_available).length;
    if (elements.statAvailability) {
      elements.statAvailability.textContent = String(availableCount);
    }

    elements.availabilityResults.innerHTML = state.availability
      .map(
        (room) => `
          <article class="room-card">
            <header>
              <div>
                <h3>${room.name}</h3>
                <p class="muted">${room.location}</p>
              </div>
              <span class="pill ${statusClass(room.availability_status)}">${room.availability_status}</span>
            </header>
            <ul class="meta-list">
              <li>Capacity: ${room.capacity}</li>
              <li>Status: ${room.status}</li>
              <li>Amenities: ${
                room.amenities.length
                  ? room.amenities.map((item) => item.name).join(", ")
                  : "None"
              }</li>
            </ul>
              <button
              class="primary"
              type="button"
              data-book-room="${room.id}"
              ${room.is_available ? "" : "disabled"}
            >
              ${room.is_available ? "Book this room" : "Unavailable"}
            </button>
          </article>
        `,
      )
      .join("");
  };

  const renderMyBookings = () => {
    if (state.bookings.length === 0) {
      elements.myBookingsList.innerHTML =
        '<div class="empty-state">No bookings yet for this employee.</div>';
      if (elements.statBookings) {
        elements.statBookings.textContent = "0";
      }
      return;
    }

    const activeBookings = state.bookings.filter((booking) => booking.status === "ACTIVE").length;
    if (elements.statBookings) {
      elements.statBookings.textContent = String(activeBookings);
    }

    elements.myBookingsList.innerHTML = state.bookings
      .map(
        (booking) => `
          <article class="booking-item">
            <header>
              <div>
                <h3>${booking.rooms?.name || booking.room_id}</h3>
                <p class="muted">${formatDateTime(booking.start_time)} to ${formatDateTime(
                  booking.end_time,
                )}</p>
              </div>
              <span class="pill ${statusClass(booking.status)}">${booking.status}</span>
            </header>
            <ul class="meta-list">
              <li>Location: ${booking.rooms?.location || "-"}</li>
              <li>Source: ${booking.source}</li>
            </ul>
            <div class="action-row">
              <button class="secondary" type="button" data-edit-booking="${booking.id}">Edit</button>
              <button class="danger" type="button" data-cancel-booking="${booking.id}">Cancel</button>
            </div>
          </article>
        `,
      )
      .join("");
  };

  const setAuthState = (user) => {
    state.currentUser = user;
    elements.dashboard.style.display = "grid";
    elements.logoutButton.style.display = "inline-flex";

    elements.userName.textContent = user.name;
    elements.userEmail.textContent = `${user.email} · ${user.role}`;
    if (elements.userId) {
      elements.userId.textContent = `User ID: ${user.id}`;
    }
    document.body.classList.remove("auth-pending");
  };

  const loadRooms = async () => {
    state.rooms = await fetchAuthed("/api/rooms");
    renderRoomOptions();
  };

  const loadMyBookings = async () => {
    state.bookings = await fetchAuthed("/api/my-bookings");
    renderMyBookings();
  };

  const loadAvailability = async () => {
    if (!elements.availabilityStart.value || !elements.availabilityEnd.value) {
      state.availability = [];
      renderAvailability();
      return;
    }

    const start = new Date(elements.availabilityStart.value).toISOString();
    const end = new Date(elements.availabilityEnd.value).toISOString();

    state.availability = await fetchAuthed(
      `/api/rooms/availability?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`,
    );

    renderAvailability();
  };

  const ensureUserSession = async () => {
    const session = await getSession();

    if (!session) {
      window.location.href = "/";
      return false;
    }

    const currentUser = await getCurrentUser();

    if (currentUser.role === "ADMIN") {
      window.location.href = "/admin";
      return false;
    }

    setAuthState(currentUser);

    await Promise.all([loadRooms(), loadMyBookings()]);
    renderAvailability();
    return true;
  };

  const handleAvailabilitySubmit = async (event) => {
    event.preventDefault();
    clearMessage(elements.message);

    try {
      await loadAvailability();
      setMessage(elements.message, "success", "Availability loaded.");
    } catch (error) {
      setMessage(elements.message, "error", error.message);
    }
  };

  const handleBookingUpdate = async (event) => {
    event.preventDefault();
    clearMessage(elements.message);

    try {
      const bookingId = elements.bookingId.value;

      if (!bookingId) {
        throw new Error("Select one of your bookings to edit first.");
      }

      await fetchAuthed(`/api/bookings/${bookingId}`, {
        method: "PUT",
        body: JSON.stringify({
          room_id: elements.bookingRoomId.value,
          start_time: new Date(elements.bookingStartTime.value).toISOString(),
          end_time: new Date(elements.bookingEndTime.value).toISOString(),
          source: "WEB",
        }),
      });

      resetBookingForm();
      await Promise.all([loadMyBookings(), loadAvailability()]);
      setMessage(elements.message, "success", "Booking updated successfully.");
    } catch (error) {
      setMessage(elements.message, "error", error.message);
    }
  };

  elements.availabilityResults.addEventListener("click", async (event) => {
    const target = event.target;

    if (!(target instanceof HTMLElement) || !target.dataset.bookRoom) {
      return;
    }

    clearMessage(elements.message);

    try {
      if (!elements.availabilityStart.value || !elements.availabilityEnd.value) {
        throw new Error("Choose start and end time first.");
      }

      await fetchAuthed("/api/bookings", {
        method: "POST",
        body: JSON.stringify({
          room_id: target.dataset.bookRoom,
          start_time: new Date(elements.availabilityStart.value).toISOString(),
          end_time: new Date(elements.availabilityEnd.value).toISOString(),
          source: "WEB",
        }),
      });

      await Promise.all([loadMyBookings(), loadAvailability()]);
      setMessage(elements.message, "success", "Room booked successfully.");
    } catch (error) {
      setMessage(elements.message, "error", error.message);
    }
  });

  elements.myBookingsList.addEventListener("click", async (event) => {
    const target = event.target;

    if (!(target instanceof HTMLElement)) {
      return;
    }

    const editId = target.dataset.editBooking;
    const cancelId = target.dataset.cancelBooking;

    if (editId) {
      const booking = state.bookings.find((item) => item.id === editId);

      if (!booking) {
        return;
      }

      elements.bookingId.value = booking.id;
      elements.bookingRoomId.value = booking.room_id;
      elements.bookingStartTime.value = toLocalInputValue(booking.start_time);
      elements.bookingEndTime.value = toLocalInputValue(booking.end_time);
      elements.bookingFormTitle.textContent = `Edit: ${
        booking.rooms?.name || booking.room_id
      }`;
      return;
    }

    if (!cancelId) {
      return;
    }

    if (!window.confirm("Cancel this booking?")) {
      return;
    }

    clearMessage(elements.message);

    try {
      await fetchAuthed(`/api/bookings/${cancelId}?source=WEB`, {
        method: "DELETE",
      });

      resetBookingForm();
      await Promise.all([loadMyBookings(), loadAvailability()]);
      setMessage(elements.message, "success", "Booking cancelled successfully.");
    } catch (error) {
      setMessage(elements.message, "error", error.message);
    }
  });

  elements.availabilityForm.addEventListener("submit", handleAvailabilitySubmit);
  elements.availabilityResetButton.addEventListener("click", () => {
    elements.availabilityForm.reset();
    state.availability = [];
    renderAvailability();
  });
  elements.bookingForm.addEventListener("submit", handleBookingUpdate);
  elements.bookingResetButton.addEventListener("click", resetBookingForm);
  elements.logoutButton.addEventListener("click", async () => {
    await signOut();
    window.location.href = "/";
  });

  const init = async () => {
    await onAuthStateChange(() => {
      ensureUserSession().catch((error) => {
        if (/access required|forbidden|not allowed|unauthorized/i.test(error.message)) {
          redirectToNoAccess({
            title: "Employee Access Required",
            message:
              "Your Slack account does not have access to this booking portal. Please use your approved company workspace account.",
          });
          return;
        }

        setMessage(elements.message, "error", error.message);
      });
    });

    try {
      await ensureUserSession();
    } catch (error) {
      if (/access required|forbidden|not allowed|unauthorized/i.test(error.message)) {
        redirectToNoAccess({
          title: "Employee Access Required",
          message:
            "Your Slack account does not have access to this booking portal. Please use your approved company workspace account.",
        });
        return;
      }

      document.body.classList.remove("auth-pending");
      setMessage(elements.message, "error", error.message);
    }
  };

  init();
})();
