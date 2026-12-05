
<?php

require_once "db.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    exit("Invalid request.");
}

// Get form data
$title = trim($_POST["activityTitle"] ?? "");
$description = trim($_POST["activityDescription"] ?? "");

// Validate text fields
if ($title === "" || $description === "") {
    exit("Please fill in all required fields.");
}

if (mb_strlen($title) > 150 || mb_strlen($description) > 2000) {
    exit("Input is too long.");
}

// Check uploaded photo
if (!isset($_FILES["activityPhoto"]) ||
    $_FILES["activityPhoto"]["error"] !== UPLOAD_ERR_OK) {
    exit("Please upload a valid activity photo.");
}

$file = $_FILES["activityPhoto"];

// Maximum file size: 5 MB
if ($file["size"] > 5 * 1024 * 1024) {
    exit("Photo must be smaller than 5 MB.");
}

// Validate actual image type
$finfo = new finfo(FILEINFO_MIME_TYPE);
$mimeType = $finfo->file($file["tmp_name"]);

$allowedTypes = [
    "image/jpeg" => "jpg",
    "image/png"  => "png",
    "image/webp" => "webp"
];

if (!isset($allowedTypes[$mimeType]) ||
    getimagesize($file["tmp_name"]) === false) {
    exit("Only JPG, PNG and WEBP images are allowed.");
}

// Upload directory
$uploadDir = __DIR__ . "/../uploads/";

if (!is_dir($uploadDir)) {
    exit("Upload folder does not exist.");
}

// Generate a unique filename
$fileName = bin2hex(random_bytes(16)) . "." .
            $allowedTypes[$mimeType];

$filePath = $uploadDir . $fileName;

// Move uploaded image
if (!move_uploaded_file($file["tmp_name"], $filePath)) {
    exit("Photo upload failed.");
}

// Save relative photo path
$photoPath = "uploads/" . $fileName;

// Insert activity into database
$stmt = $conn->prepare(
    "INSERT INTO activities
    (activity_title, activity_description, activity_photo, points_awarded)
    VALUES (?, ?, ?, 20)"
);

if (!$stmt) {
    unlink($filePath);
    exit("Database query failed.");
}

$stmt->bind_param(
    "sss",
    $title,
    $description,
    $photoPath
);

if ($stmt->execute()) {

    echo "
    <!DOCTYPE html>
    <html>
    <head>
        <title>Activity Submitted</title>
    </head>
    <body>
        <h2>Activity Submitted Successfully!</h2>
        <p>Your activity has been saved.</p>
        <h3>+20 Points Awarded!</h3>
        <a href='../index.html'>Back to Eco Life</a>
    </body>
    </html>
    ";

} else {

    unlink($filePath);
    echo "Unable to save activity. Please try again.";

}

$stmt->close();
$conn->close();

?>
