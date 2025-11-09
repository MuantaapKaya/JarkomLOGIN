using Microsoft.AspNetCore.Mvc;
using System.DirectoryServices.Protocols;
using System.Net;
using System.Text.Json;

namespace backend.Controllers // Pastikan namespace-nya sesuai nama folder proyek Anda
{
    public record LoginRequest(string Username, string Password);
    public record GoogleCallbackRequest(string Code);

    [ApiController]
    [Route("api/auth")]
    public class AuthController : ControllerBase
    {
        private readonly IHttpClientFactory _httpClientFactory;
        public AuthController(IHttpClientFactory httpClientFactory)
        {
            _httpClientFactory = httpClientFactory;
        }

        [HttpPost("ldap-login")]
        public IActionResult LdapLogin([FromBody] LoginRequest request)
        {
            try
            {
                // === GANTI INI ===
                string ldapServer = "ldap.kampus-anda.ac.id"; 
                var connection = new LdapConnection(ldapServer);

                var credentials = new NetworkCredential(request.Username, request.Password);
                connection.Bind(credentials); 

                return Ok(new { message = $"Login LDAP {request.Username} berhasil!" });
            }
            catch (LdapException)
            {
                return Unauthorized(new { message = "Login LDAP gagal: Kredensial salah." });
            }
        }

        [HttpPost("google-login")]
        public async Task<IActionResult> GoogleLogin([FromBody] GoogleCallbackRequest request)
        {
            // === GANTI INI SEMUA ===
            string CLIENT_ID = "ID_CLIENT_GOOGLE_ANDA.apps.googleusercontent.com";
            string CLIENT_SECRET = "RAHASIA_CLIENT_GOOGLE_ANDA";
            string REDIRECT_URI = "http://localhost:3000"; // Harus sama dengan di Google Console

            var client = _httpClientFactory.CreateClient();
            var tokenRequestData = new Dictionary<string, string>
            {
                { "code", request.Code },
                { "client_id", CLIENT_ID },
                { "client_secret", CLIENT_SECRET },
                { "redirect_uri", REDIRECT_URI },
                { "grant_type", "authorization_code" }
            };

            var response = await client.PostAsync("https://oauth2.googleapis.com/token", 
                                                  new FormUrlEncodedContent(tokenRequestData));

            if (!response.IsSuccessStatusCode)
            {
                return BadRequest(new { message = "Gagal menukar kode." });
            }

            var json = await response.Content.ReadAsStringAsync();
            return Ok(new { message = "Login Google berhasil!", responseData = json });
        }
    }
}