const movie = JSON.parse(localStorage.getItem("selectedMovie"));

const seatContainer = document.getElementById("seatContainer");
const movieTitle = document.getElementById("movieTitle");
const countSpan = document.getElementById("count");
const totalSpan = document.getElementById("total");

const ticketPrice = 150;
const bookedSeats = [2, 5, 12];

let selectedSeats = [];

if (!movie || !localStorage.getItem("loggedInUser")) {
    window.location.href = "auth.html";
}

movieTitle.innerHTML =
    `Seats for ${movie.title} on ${movie.date}
     at ${movie.time} (${movie.theatre})`;

/* Create Seats */

for (let i = 0; i < 40; i++) {

    const seat = document.createElement("div");

    seat.classList.add("seat");

    if (bookedSeats.includes(i)) {
        seat.classList.add("booked");
    }

    seat.addEventListener("click", () => {

        if (!seat.classList.contains("booked")) {

            seat.classList.toggle("selected");

            updateSelection();
        }
    });

    seatContainer.appendChild(seat);
}

/* Update Selected Seats */

function updateSelection() {

    selectedSeats =
        [...document.querySelectorAll(".seat.selected")];

    countSpan.textContent =
        selectedSeats.length;

    totalSpan.textContent =
        selectedSeats.length * ticketPrice;
}

/* Book Seats */

function bookSeats() {

    if (selectedSeats.length === 0) {

        alert("Please select at least one seat");

        return;
    }

    const seatIndexes = selectedSeats.map(seat =>
        Array.from(seatContainer.children)
            .indexOf(seat)
    );

    const seatNames = seatIndexes.map(index => {

        const row =
            String.fromCharCode(
                65 + Math.floor(index / 8)
            );

        const col =
            (index % 8) + 1;

        return row + col;
    });

    const bookingId =
        "BK" +
        Math.random()
            .toString(36)
            .substring(2, 10)
            .toUpperCase();

    const booking = {

        movie: movie.title,
        date: movie.date,
        time: movie.time,
        theatre: movie.theatre,
        poster: movie.poster,
        seats: seatNames,

        user:
            localStorage.getItem(
                "loggedInUser"
            ),

        bookedAt:
            new Date().toISOString(),

        bookingId
    };

    const allBookings =
        JSON.parse(
            localStorage.getItem("bookings")
        ) || [];

    allBookings.push(booking);

    localStorage.setItem(
        "bookings",
        JSON.stringify(allBookings)
    );

    selectedSeats.forEach(seat => {

        seat.classList.remove("selected");

        seat.classList.add("booked");
    });

    updateSelection();

    showConfirmationModal(booking);
}

/* Confirmation Modal */

function showConfirmationModal(booking) {

    document.getElementById("confirmTitle")
        .textContent =
        booking.movie;

    document.getElementById("confirmPoster")
        .src =
        booking.poster;

    document.getElementById("confirmDate")
        .textContent =
        booking.date;

    document.getElementById("confirmTime")
        .textContent =
        booking.time;

    document.getElementById("confirmTheatre")
        .textContent =
        booking.theatre;

    document.getElementById("confirmSeats")
        .textContent =
        booking.seats.join(", ");

    document.getElementById("bookingId")
        .textContent =
        booking.bookingId;

    const qrDiv =
        document.getElementById("qrcode");

    qrDiv.innerHTML = "";

    new QRCode(qrDiv, {

        text:
            `Movie: ${booking.movie}
Date: ${booking.date}
Time: ${booking.time}
Theatre: ${booking.theatre}
Seats: ${booking.seats.join(", ")}
Booking ID: ${booking.bookingId}`,

        width: 128,
        height: 128
    });

    document.getElementById(
        "confirmationModal"
    ).style.display = "flex";
}

/* Download Ticket */

let isDownloading = false;

function downloadTicketAsImage() {

    if (isDownloading) return;

    isDownloading = true;

    const ticket =
        document.getElementById("ticketArea");

    html2canvas(ticket, {

        scale: 2,

        useCORS: true

    }).then(canvas => {

        const link =
            document.createElement("a");

        link.download =
            "movie-ticket.png";

        link.href =
            canvas.toDataURL("image/png");

        link.click();

        isDownloading = false;

        setTimeout(() => {

            document.getElementById(
                "confirmationModal"
            ).style.display = "none";

            window.location.href =
                "index.html";

        }, 1000);

    }).catch(err => {

        console.error(err);

        alert("Download failed");

        isDownloading = false;
    });
}