(function () {
  document.body.classList.add("auth-pending");

  const { clearMessage, fetchAuthed, formatDateTime, getCurrentUser, getSession, onAuthStateChange, setMessage, signOut, statusClass } =
    window.appCommon;

  const state = {
    currentUser: null,
    users: [],
    amenities: [],
    rooms: [],
    bookings: [],
    logs: [],
  };

  const elements = {
    adminEmail: document.getElementById("admin-email"),
    adminName: document.getElementById("admin-name"),
    bookingEndTime: document.getElementById("booking-end-time"),
    bookingForm: document.getElementById("booking-form"),
    bookingFormTitle: document.getElementById("booking-form-title"),
    bookingId: document.getElementById("booking-id"),
    bookingResetButton: document.getElementById("booking-reset-button"),
    bookingRoomId: document.getElementById("booking-room-id"),
    bookingStartTime: document.getElementById("booking-start-time"),
    bookingsBody: document.getElementById("bookings-table-body"),
    bookingsCount: document.getElementById("bookings-count"),
    dashboard: document.getElementById("admin-dashboard"),
    logoutButton: document.getElementById("admin-logout-button"),
    logsCount: document.getElementById("logs-count"),
    logsList: document.getElementById("logs-list"),
    message: document.getElementById("admin-message"),
    refreshButton: document.getElementById("admin-refresh-button"),
    roomCapacity: document.getElementById("room-capacity"),
    roomForm: document.getElementById("room-form"),
    roomFormTitle: document.getElementById("room-form-title"),
    roomId: document.getElementById("room-id"),
    roomLocation: document.getElementById("room-location"),
    roomName: document.getElementById("room-name"),
    roomResetButton: document.getElementById("room-reset-button"),
    roomStatus: document.getElementById("room-status"),
    roomsCount: document.getElementById("rooms-count"),
    roomsGrid: document.getElementById("rooms-grid"),
    amenityOptions: document.getElementById("amenity-options"),
    userId: document.getElementById("admin-user-id"),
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

  const getSelectedAmenityIds = () =>
    Array.from(
      elements.amenityOptions.querySelectorAll('input[type="checkbox"]:checked'),
    ).map((input) => input.value);

  const userNameById = (userId) => {
    const user = state.users.find((item) => item.id === userId);
    return user ? user.name : userId || "-";
  };

  const roomNameById = (roomId) => {
    const room = state.rooms.find((item) => item.id === roomId);
    return room ? room.name : roomId;
  };

  const resetRoomForm = () => {
    elements.roomForm.reset();
    elements.roomId.value = "";
    elements.roomStatus.value = "ACTIVE";
    elements.roomFormTitle.textContent = "Create room";
    elements.amenityOptions
      .querySelectorAll('input[type="checkbox"]')
      .forEach((input) => {
        input.checked = false;
      });
  };

  const resetBookingForm = () => {
    elements.bookingForm.reset();
    elements.bookingId.value = "";
    elements.bookingFormTitle.textContent = "Edit booking";
  };

  const renderAmenityOptions = () => {
    elements.amenityOptions.innerHTML = state.amenities
      .map(
        (amenity) => `
          <label class="checkbox-chip">
            <input type="checkbox" value="${amenity.id}" />
            <span>${amenity.name}</span>
          </label>
        `,
      )
      .join("");
  };

  const renderRoomOptions = () => {
    elements.bookingRoomId.innerHTML = state.rooms
      .map((room) => `<option value="${room.id}">${room.name}</option>`)
      .join("");
  };

  const renderStats = () => {
    elements.roomsCount.textContent = String(state.rooms.length);
    elements.bookingsCount.textContent = String(state.bookings.length);
    elements.logsCount.textContent = String(state.logs.length);
  };

  const renderRooms = () => {
    if (state.rooms.length === 0) {
      elements.roomsGrid.innerHTML =
        '<div class="empty-state">No rooms available yet.</div>';
      return;
    }

    elements.roomsGrid.innerHTML = state.rooms
      .map(
        (room) => `
          <article class="room-card">
            <header>
              <div>
                <h3>${room.name}</h3>
                <p class="muted">${room.location}</p>
              </div>
              <span class="pill ${statusClass(room.status)}">${room.status}</span>
            </header>
            <ul class="meta-list">
              <li>Capacity: ${room.capacity}</li>
              <li>Amenities: ${
                room.amenities.length
                  ? room.amenities.map((item) => item.name).join(", ")
                  : "None"
              }</li>
            </ul>
            <div class="action-row">
              <button class="secondary" data-room-edit="${room.id}" type="button">Edit</button>
              <button class="danger" data-room-delete="${room.id}" type="button">Delete</button>
            </div>
          </article>
        `,
      )
      .join("");
  };

  const renderBookings = () => {
    if (state.bookings.length === 0) {
      elements.bookingsBody.innerHTML =
        '<tr><td colspan="5"><div class="empty-state">No bookings found.</div></td></tr>';
      return;
    }

    elements.bookingsBody.innerHTML = state.bookings
      .map(
        (booking) => `
          <tr>
            <td>${userNameById(booking.user_id)}</td>
            <td>${roomNameById(booking.room_id)}</td>
            <td>${formatDateTime(booking.start_time)}<br />${formatDateTime(booking.end_time)}</td>
            <td><span class="pill ${statusClass(booking.status)}">${booking.status}</span></td>
            <td>
              <div class="action-row">
                <button class="secondary" data-booking-edit="${booking.id}" type="button">Edit</button>
                <button class="danger" data-booking-cancel="${booking.id}" type="button">Cancel</button>
              </div>
            </td>
          </tr>
        `,
      )
      .join("");
  };

  const renderLogs = () => {
    if (state.logs.length === 0) {
      elements.logsList.innerHTML =
        '<div class="empty-state">No audit logs found.</div>';
      return;
    }

    elements.logsList.innerHTML = state.logs
      .slice(0, 40)
      .map(
        (log) => `
          <article class="log-item">
            <header>
              <div>
                <h3>${log.message}</h3>
                <p class="muted">${formatDateTime(log.created_at)}</p>
              </div>
              <span class="pill ${statusClass(log.action_type)}">${log.action_type}</span>
            </header>
            <ul class="meta-list">
              <li>Entity: ${log.entity_type} / ${log.entity_id}</li>
              <li>Actor: ${userNameById(log.actor_user_id)}</li>
              <li>Source: ${log.source}</li>
            </ul>
          </article>
        `,
      )
      .join("");
  };

  const renderAll = () => {
    renderAmenityOptions();
    renderRoomOptions();
    renderStats();
    renderRooms();
    renderBookings();
    renderLogs();
  };

  const setAuthState = (user) => {
    state.currentUser = user;
    elements.dashboard.style.display = "grid";
    elements.logoutButton.style.display = "inline-flex";

    elements.adminName.textContent = user.name;
    elements.adminEmail.textContent = `${user.email} · ${user.role}`;
    if (elements.userId) {
      elements.userId.textContent = `User ID: ${user.id}`;
    }
    document.body.classList.remove("auth-pending");
  };

  const loadDashboardData = async () => {
    const [users, amenities, rooms, bookings, logs] = await Promise.all([
      fetchAuthed("/api/users"),
      fetchAuthed("/api/amenities"),
      fetchAuthed("/api/rooms"),
      fetchAuthed("/api/admin/bookings"),
      fetchAuthed("/api/admin/logs"),
    ]);

    state.users = users;
    state.amenities = amenities;
    state.rooms = rooms;
    state.bookings = bookings;
    state.logs = logs;

    renderAll();
  };

  const ensureAdminSession = async () => {
    const session = await getSession();

    if (!session) {
      window.location.href = "/";
      return false;
    }

    const currentUser = await getCurrentUser();

    if (currentUser.role !== "ADMIN") {
      window.location.href = "/employee";
      return false;
    }

    clearMessage(elements.message);
    setAuthState(currentUser);
    await loadDashboardData();
    return true;
  };

  const handleRoomSubmit = async (event) => {
    event.preventDefault();
    clearMessage(elements.message);

    try {
      const roomId = elements.roomId.value;
      const payload = {
        name: elements.roomName.value.trim(),
        location: elements.roomLocation.value.trim(),
        capacity: Number(elements.roomCapacity.value),
        status: elements.roomStatus.value,
        amenity_ids: getSelectedAmenityIds(),
      };

      await fetchAuthed(roomId ? `/api/rooms/${roomId}` : "/api/rooms", {
        method: roomId ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });

      resetRoomForm();
      await loadDashboardData();
      setMessage(elements.message, "success", "Room saved successfully.");
    } catch (error) {
      setMessage(elements.message, "error", error.message);
    }
  };

  const handleBookingSubmit = async (event) => {
    event.preventDefault();
    clearMessage(elements.message);

    try {
      const bookingId = elements.bookingId.value;

      if (!bookingId) {
        throw new Error("Select a booking to edit first.");
      }

      await fetchAuthed(`/api/admin/bookings/${bookingId}`, {
        method: "PUT",
        body: JSON.stringify({
          room_id: elements.bookingRoomId.value,
          start_time: new Date(elements.bookingStartTime.value).toISOString(),
          end_time: new Date(elements.bookingEndTime.value).toISOString(),
          source: "ADMIN",
        }),
      });

      resetBookingForm();
      await loadDashboardData();
      setMessage(elements.message, "success", "Booking updated successfully.");
    } catch (error) {
      setMessage(elements.message, "error", error.message);
    }
  };

  elements.roomsGrid.addEventListener("click", async (event) => {
    const target = event.target;

    if (!(target instanceof HTMLElement)) {
      return;
    }

    const roomId = target.dataset.roomEdit || target.dataset.roomDelete;

    if (!roomId) {
      return;
    }

    clearMessage(elements.message);

    if (target.dataset.roomEdit) {
      const room = state.rooms.find((item) => item.id === roomId);

      if (!room) {
        return;
      }

      elements.roomId.value = room.id;
      elements.roomName.value = room.name;
      elements.roomLocation.value = room.location;
      elements.roomCapacity.value = String(room.capacity);
      elements.roomStatus.value = room.status;
      elements.roomFormTitle.textContent = `Edit room: ${room.name}`;

      const selectedAmenityIds = new Set(room.amenities.map((item) => item.id));
      elements.amenityOptions
        .querySelectorAll('input[type="checkbox"]')
        .forEach((input) => {
          input.checked = selectedAmenityIds.has(input.value);
        });

      return;
    }

    if (!window.confirm("Delete this room? This fails if booking history exists.")) {
      return;
    }

    try {
      await fetchAuthed(`/api/rooms/${roomId}`, {
        method: "DELETE",
      });

      resetRoomForm();
      await loadDashboardData();
      setMessage(elements.message, "success", "Room deleted successfully.");
    } catch (error) {
      setMessage(elements.message, "error", error.message);
    }
  });

  elements.bookingsBody.addEventListener("click", async (event) => {
    const target = event.target;

    if (!(target instanceof HTMLElement)) {
      return;
    }

    const editId = target.dataset.bookingEdit;
    const cancelId = target.dataset.bookingCancel;

    if (editId) {
      const booking = state.bookings.find((item) => item.id === editId);

      if (!booking) {
        return;
      }

      elements.bookingId.value = booking.id;
      elements.bookingRoomId.value = booking.room_id;
      elements.bookingStartTime.value = toLocalInputValue(booking.start_time);
      elements.bookingEndTime.value = toLocalInputValue(booking.end_time);
      elements.bookingFormTitle.textContent = `Edit booking: ${roomNameById(
        booking.room_id,
      )}`;
      return;
    }

    if (!cancelId) {
      return;
    }

    if (!window.confirm("Cancel this booking?")) {
      return;
    }

    try {
      await fetchAuthed(`/api/admin/bookings/${cancelId}?source=ADMIN`, {
        method: "DELETE",
      });

      resetBookingForm();
      await loadDashboardData();
      setMessage(elements.message, "success", "Booking cancelled successfully.");
    } catch (error) {
      setMessage(elements.message, "error", error.message);
    }
  });

  elements.roomForm.addEventListener("submit", handleRoomSubmit);
  elements.bookingForm.addEventListener("submit", handleBookingSubmit);
  elements.roomResetButton.addEventListener("click", resetRoomForm);
  elements.bookingResetButton.addEventListener("click", resetBookingForm);
  elements.refreshButton.addEventListener("click", async () => {
    clearMessage(elements.message);

    try {
      await loadDashboardData();
      setMessage(elements.message, "success", "Dashboard refreshed.");
    } catch (error) {
      setMessage(elements.message, "error", error.message);
    }
  });
  elements.logoutButton.addEventListener("click", async () => {
    try {
      await signOut();
    } catch (error) {
      setMessage(
        elements.message,
        "error",
        error?.message || "Sign out failed. Redirecting anyway.",
      );
    } finally {
      window.location.replace("/");
    }
  });

  const init = async () => {
    await onAuthStateChange(() => {
      ensureAdminSession().catch((error) => {
        setMessage(elements.message, "error", error.message);
      });
    });

    try {
      await ensureAdminSession();
    } catch (error) {
      document.body.classList.remove("auth-pending");
      setMessage(elements.message, "error", error.message);
    }
  };

  init();
})();
