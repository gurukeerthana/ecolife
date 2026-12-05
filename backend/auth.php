<?php

header("Content-Type: application/json; charset=utf-8");

$isHttps = isset($_SERVER["HTTPS"]) && $_SERVER["HTTPS"] !== "off";
session_set_cookie_params([
    "lifetime" => 0,
    "path" => "/",
    "secure" => $isHttps,
    "httponly" => true,
    "samesite" => "Lax"
]);
session_start();

require_once __DIR__ . "/database.php";

function respond($status, $payload)
{
    http_response_code($status);
    echo json_encode($payload);
    exit;
}

function publicUser($row)
{
    return [
        "id" => (int) $row["id"],
        "name" => $row["name"],
        "email" => $row["email"],
        "phone" => $row["phone"],
        "college" => $row["college"]
    ];
}

function getUserById($conn, $id)
{
    $stmt = $conn->prepare(
        "SELECT id, name, email, phone, college FROM users WHERE id = ?"
    );
    if (!$stmt) {
        respond(500, ["success" => false, "message" => "Unable to access the account database."]);
    }

    $stmt->bind_param("i", $id);
    $stmt->execute();
    $result = $stmt->get_result();
    $user = $result->fetch_assoc();
    $stmt->close();
    return $user;
}

$action = $_SERVER["REQUEST_METHOD"] === "GET"
    ? ($_GET["action"] ?? "")
    : ($_POST["action"] ?? "");

if ($action === "me" && $_SERVER["REQUEST_METHOD"] === "GET") {
    if (empty($_SESSION["user_id"])) {
        respond(200, ["success" => true, "user" => null]);
    }

    try {
        $row = getUserById($conn, (int) $_SESSION["user_id"]);
        if (!$row) {
            session_unset();
            session_destroy();
            respond(200, ["success" => true, "user" => null]);
        }
        respond(200, ["success" => true, "user" => publicUser($row)]);
    } catch (mysqli_sql_exception $error) {
        respond(500, ["success" => false, "message" => "Unable to check your sign-in session."]);
    }
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    respond(405, ["success" => false, "message" => "Unsupported request method."]);
}

if ($action === "register") {
    $name = trim($_POST["name"] ?? "");
    $email = strtolower(trim($_POST["email"] ?? ""));
    $phone = trim($_POST["phone"] ?? "");
    $college = trim($_POST["college"] ?? "");
    $password = $_POST["password"] ?? "";

    if (strlen($name) < 2 || strlen($name) > 150 ||
        !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 254 ||
        strlen($phone) < 3 || strlen($phone) > 32 ||
        strlen($college) < 1 || strlen($college) > 200 ||
        strlen($password) < 8 || strlen($password) > 72) {
        respond(422, ["success" => false, "message" => "Enter valid account details and a password of 8 to 72 bytes."]);
    }

    try {
        $stmt = $conn->prepare(
            "INSERT INTO users (name, email, phone, college, password_hash)
             VALUES (?, ?, ?, ?, ?)"
        );
        if (!$stmt) {
            respond(500, ["success" => false, "message" => "Unable to create your account."]);
        }

        $passwordHash = password_hash($password, PASSWORD_DEFAULT);
        $stmt->bind_param("sssss", $name, $email, $phone, $college, $passwordHash);
        $stmt->execute();
        $userId = $stmt->insert_id;
        $stmt->close();

        session_regenerate_id(true);
        $_SESSION["user_id"] = $userId;
        $row = getUserById($conn, $userId);
        respond(201, ["success" => true, "user" => publicUser($row)]);
    } catch (mysqli_sql_exception $error) {
        if ((int) $error->getCode() === 1062) {
            respond(409, ["success" => false, "message" => "An account with this email already exists."]);
        }
        respond(500, ["success" => false, "message" => "Unable to create your account. Please try again."]);
    }
}

if ($action === "login") {
    $email = strtolower(trim($_POST["email"] ?? ""));
    $password = $_POST["password"] ?? "";

    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === "") {
        respond(422, ["success" => false, "message" => "Enter a valid email address and password."]);
    }

    try {
        $stmt = $conn->prepare(
            "SELECT id, name, email, phone, college, password_hash
             FROM users WHERE email = ?"
        );
        if (!$stmt) {
            respond(500, ["success" => false, "message" => "Unable to sign in right now."]);
        }
        $stmt->bind_param("s", $email);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        $stmt->close();

        if (!$row || !password_verify($password, $row["password_hash"])) {
            respond(401, ["success" => false, "message" => "Email or password is incorrect."]);
        }

        session_regenerate_id(true);
        $_SESSION["user_id"] = (int) $row["id"];
        respond(200, ["success" => true, "user" => publicUser($row)]);
    } catch (mysqli_sql_exception $error) {
        respond(500, ["success" => false, "message" => "Unable to sign in right now. Please try again."]);
    }
}

if ($action === "profile") {
    if (empty($_SESSION["user_id"])) {
        respond(401, ["success" => false, "message" => "Please sign in again to update your profile."]);
    }

    $name = trim($_POST["name"] ?? "");
    $phone = trim($_POST["phone"] ?? "");
    $college = trim($_POST["college"] ?? "");
    if (strlen($name) < 2 || strlen($name) > 150 ||
        strlen($phone) < 3 || strlen($phone) > 32 ||
        strlen($college) < 1 || strlen($college) > 200) {
        respond(422, ["success" => false, "message" => "Check your name, phone number, and college details."]);
    }

    try {
        $userId = (int) $_SESSION["user_id"];
        $stmt = $conn->prepare(
            "UPDATE users SET name = ?, phone = ?, college = ? WHERE id = ?"
        );
        if (!$stmt) {
            respond(500, ["success" => false, "message" => "Unable to update your profile."]);
        }
        $stmt->bind_param("sssi", $name, $phone, $college, $userId);
        $stmt->execute();
        $stmt->close();

        $row = getUserById($conn, $userId);
        respond(200, ["success" => true, "user" => publicUser($row)]);
    } catch (mysqli_sql_exception $error) {
        respond(500, ["success" => false, "message" => "Unable to update your profile. Please try again."]);
    }
}

if ($action === "logout") {
    $_SESSION = [];
    if (ini_get("session.use_cookies")) {
        $params = session_get_cookie_params();
        setcookie(session_name(), "", time() - 42000, $params["path"], $params["domain"], $params["secure"], $params["httponly"]);
    }
    session_destroy();
    respond(200, ["success" => true]);
}

respond(400, ["success" => false, "message" => "Unknown authentication action."]);

?>
