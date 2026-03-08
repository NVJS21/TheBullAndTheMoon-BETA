<?php
// Set headers to allow AJAX requests (CORS if needed, and JSON response)
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Content-Type: application/json; charset=UTF-8");

// Parse JSON payload (since we will fetch() with JSON)
$data = json_decode(file_get_contents("php://input"), true);

if ($_SERVER["REQUEST_METHOD"] !== "POST" || !$data) {
    echo json_encode(["success" => false, "message" => "Invalid request method."]);
    exit;
}

// Sanitize inputs
$name    = htmlspecialchars(strip_tags(trim($data["name"] ?? '')));
$company = htmlspecialchars(strip_tags(trim($data["company"] ?? '')));
$domain  = htmlspecialchars(strip_tags(trim($data["domain"] ?? '')));
$email   = filter_var(trim($data["email"] ?? ''), FILTER_SANITIZE_EMAIL);
$message = htmlspecialchars(strip_tags(trim($data["message"] ?? '')));

// Validation
if (empty($name) || empty($company) || empty($email) || empty($message)) {
    echo json_encode(["success" => false, "message" => "Please fill all required fields."]);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(["success" => false, "message" => "Invalid email format."]);
    exit;
}

// ==========================================
// 1. Email to the Owner
// ==========================================
$owner_email = "yo@bullmoonlabs.com";
$owner_subject = "Nuevo Lead desde la Web: $company";

$owner_body = "Has recibido una nueva consulta desde el formulario web.\n\n" .
              "Detalles del Contacto:\n" .
              "Nombre: $name\n" .
              "Empresa: $company\n" .
              "Dominio: $domain\n" .
              "Email: $email\n\n" .
              "Mensaje:\n$message\n";

// Headers for owner email
$owner_headers = "From: noreply@bullmoonlabs.com\r\n" .
                 "Reply-To: $email\r\n" .
                 "X-Mailer: PHP/" . phpversion();

// Send email to Owner
$mail_to_owner = mail($owner_email, $owner_subject, $owner_body, $owner_headers);

// ==========================================
// 2. Auto-responder to the Client
// ==========================================
$client_subject = "The Bull and The Moon - We received your message";

$client_body = "Hello $name,\n\n" .
               "Thank you for contacting The Bull and The Moon. We have successfully received your message regarding your project at $company.\n\n" .
               "Our team will review your inquiry and get back to you shortly.\n\n" .
               "Best regards,\n" .
               "The Bull and The Moon Team\n" .
               "https://bullmoonlabs.com";

// Headers for client email
$client_headers = "From: The Bull and The Moon <yo@bullmoonlabs.com>\r\n" .
                  "Reply-To: yo@bullmoonlabs.com\r\n" .
                  "X-Mailer: PHP/" . phpversion();

// Send auto-responder to Client
$mail_to_client = mail($email, $client_subject, $client_body, $client_headers);

// Check if at least the owner email was sent successfully
if ($mail_to_owner) {
    echo json_encode(["success" => true, "message" => "Your message has been sent successfully."]);
} else {
    // If the server cannot send emails (e.g. localhost without SMTP)
    echo json_encode(["success" => false, "message" => "There was a problem sending your message. Please try again later."]);
}
?>
