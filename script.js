let count = 0;
let list = $("#todo-list");

function addItem(card) {
  const title = card.find(".card-title").text().trim();
  const author = card.find(".card-text.small").first().text().trim();

  const alreadyAdded = list.children().filter(function () {
    return $(this).attr("data-title") === title;
  }).length > 0;

  if (alreadyAdded) {
    return;
  }

  while ($("#todo-" + count).length) {
    count++;
  }

  const newToDoElement = $("<div></div>");
  newToDoElement.attr("id", "todo-" + count);
  newToDoElement.attr("data-title", title);

  const textWrap = $("<span></span>");
  textWrap.append($("<strong></strong>").text(title));
  textWrap.append($("<small></small>").addClass("text-body-secondary d-block").text(author));

  const delButton = $("<button></button>");
  delButton.attr("id", count);
  delButton.text("видалити");
  delButton.addClass("btn btn-outline-danger btn-sm ms-auto");
  delButton.click(deleteToDo.bind(this, count));

  newToDoElement.append(textWrap);
  newToDoElement.append(delButton);

  list.append(newToDoElement);
  count++;

  $("#empty-selection").hide();

  newToDoElement.hide().fadeIn(300);
}

function deleteToDo(j) {
  const toDo = $("#todo-" + j);
  const title = toDo.attr("data-title");

  toDo.fadeOut(200, function () {
    $(this).remove();

    $(".track-checkbox").filter(function () {
      return $(this).attr("data-title") === title;
    }).prop("checked", false);

    updateCounts();
    showEmptyStateIfNeeded();
    renderOrderBooks();
  });
}

function updateCounts() {
  let trackedCountElement = $("#tracked");
  let trackedCount = 0;

  Array.from($(".track-checkbox")).forEach(checkbox => {
    if (checkbox.checked) {
      trackedCount++;
    }
  });

  trackedCountElement.html(trackedCount);
}

function showEmptyStateIfNeeded() {
  if ($("#todo-list > div").length === 0) {
    $("#empty-selection").show();
  } else {
    $("#empty-selection").hide();
  }
}

// Обрані книги автоматично з’являються у формі замовлення.
function renderOrderBooks() {
  const box = $("#order-books");
  box.empty();

  const selected = $(".track-checkbox").filter(function () {
    return this.checked;
  });

  if (selected.length === 0) {
    const empty = $("<p></p>").addClass("small text-body-secondary mb-0")
      .text("Спочатку оберіть книги в каталозі — вони з’являться тут автоматично. ");
    empty.append($("<a></a>").attr("href", "#catalog").text("Перейти до каталогу"));
    box.append(empty);
    $("#book").val("");
    return;
  }

  selected.each(function (index) {
    const title = $(this).attr("data-title");
    const author = $(this).closest(".card").find(".card-text.small").first().text().trim();

    const row = $("<div></div>").addClass("form-check mb-2");
    const input = $("<input>")
      .addClass("form-check-input order-book")
      .attr("type", "checkbox")
      .attr("id", "order-book-" + index)
      .attr("data-title", title)
      .prop("checked", true);
    input.on("change", updateHiddenBookValue);

    const label = $("<label></label>")
      .addClass("form-check-label small")
      .attr("for", "order-book-" + index)
      .text(title + " — " + author);

    row.append(input).append(label);
    box.append(row);
  });

  updateHiddenBookValue();
}

function updateHiddenBookValue() {
  const titles = $(".order-book:checked").map(function () {
    return $(this).attr("data-title");
  }).get();

  $("#book").val(titles.join(", "));
}

// Додаткова функція: книга дня завантажується через AJAX (Open Library API).
function loadBookOfTheDay() {
  const box = $("#book-of-the-day");

  $.ajax({
    url: "https://openlibrary.org/search.json?q=Ukrainian%20literature&limit=1&fields=title,author_name,first_publish_year",
    method: "GET",
    dataType: "json",
    success: function (data) {
      const doc = data && data.docs && data.docs[0];

      if (!doc) {
        showFallbackBook(box);
        return;
      }

      const title = doc.title || "Кобзар";
      const author = doc.author_name && doc.author_name[0]
        ? doc.author_name[0]
        : "Тарас Шевченко";
      const year = doc.first_publish_year ? " (" + doc.first_publish_year + ")" : "";

      renderBook(box, title, author + year, "Книга дня з відкритого каталогу Open Library");
    },
    error: function () {
      showFallbackBook(box);
    }
  });
}

function showFallbackBook(box) {
  renderBook(box, "Кобзар", "Тарас Шевченко (1840)", "Порада бібліотеки «Слово»");
}

function renderBook(box, title, author, caption) {
  box.empty();

  const row = $("<div></div>").addClass("d-flex flex-wrap align-items-center gap-2");
  row.append($("<i></i>").addClass("bi bi-stars text-warning fs-4").attr("aria-hidden", "true"));

  const text = $("<div></div>");
  text.append($("<strong></strong>").text(title));
  text.append($("<span></span>").addClass("text-body-secondary small ms-2").text(author));
  row.append(text);

  const note = $("<div></div>").addClass("small text-body-secondary mt-1").text(caption);

  box.append(row).append(note);
  box.removeClass("alert-light").addClass("alert-success");

  // Анімація появи даних, отриманих через AJAX.
  box.hide().fadeIn(600);
}

$(function () {
  // Запам’ятовуємо назву книги для кожного прапорця каталогу.
  $(".track-checkbox").each(function () {
    const card = $(this).closest(".card");
    $(this).attr("data-title", card.find(".card-title").text().trim());
  });

  // Вибір книги в каталозі керує списком обраних.
  $(".track-checkbox").on("change", function () {
    const card = $(this).closest(".card");

    if (this.checked) {
      addItem(card);
    } else {
      const title = $(this).attr("data-title");

      list.children().filter(function () {
        return $(this).attr("data-title") === title;
      }).remove();

      showEmptyStateIfNeeded();
    }

    updateCounts();
    renderOrderBooks();
  });

  // Кнопка веде до форми, де вже відображені всі обрані книги.
  $("#order-selected").on("click", function () {
    $("#order").get(0).scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // Обробка заявки: беремо лише ті книги, які залишились позначеними у формі.
  $("#order-form").on("submit", function (event) {
    event.preventDefault();

    const chosen = $(".order-book:checked").map(function () {
      return $(this).attr("data-title");
    }).get();

    const result = $("#order-result");
    result.empty().removeClass("d-none");

    if (chosen.length === 0) {
      result.removeClass("alert-success").addClass("alert-warning")
        .append($("<strong></strong>").text("Оберіть хоча б одну книгу для замовлення."));
      result.hide().fadeIn(300);
      $("#order-books").get(0).scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    result.removeClass("alert-warning").addClass("alert-success");
    result.append($("<strong></strong>").text("Заявку прийнято!"));
    result.append($("<div></div>").addClass("small mt-1")
      .text("Книги: " + chosen.join(", ") + "."));
    result.hide().fadeIn(400);
  });

  renderOrderBooks();
  loadBookOfTheDay();
});
