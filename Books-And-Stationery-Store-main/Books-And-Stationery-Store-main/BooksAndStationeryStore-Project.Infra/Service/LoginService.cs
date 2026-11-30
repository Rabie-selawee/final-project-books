using BooksAndStationeryStore_Project.Core.Models;
using BooksAndStationeryStore_Project.Core.Repository;
using BooksAndStationeryStore_Project.Core.Service;
using Microsoft.IdentityModel.Tokens;
using Microsoft.Extensions.Configuration;
using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;

namespace BooksAndStationeryStore_Project.Infra.Service
{
    public class LoginService: ILoginService
    {

        private readonly ILoginRepository loginRepository;
        private readonly IConfiguration configuration;

        public LoginService(ILoginRepository _loginRepository, IConfiguration _configuration)
        {
            loginRepository = _loginRepository;
            configuration = _configuration;
        }


        public string Authentication(Login login)
        {
            var result = loginRepository.Authentication(login);
            if (result == null || !PasswordHashing.Verify(login.Password, result.Password)) { return null; }
            else
            {
                var secret = configuration["Jwt:SigningKey"] ?? throw new InvalidOperationException("Jwt:SigningKey is missing.");
                var issuer = configuration["Jwt:Issuer"] ?? "BooksAndStationeryStore";
                var audience = configuration["Jwt:Audience"] ?? "BooksAndStationeryStoreClient";
                var secretKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));
                var signingCredentials = new SigningCredentials(secretKey, SecurityAlgorithms.HmacSha256);

                var claims = new List<Claim>
        {
            new Claim(ClaimTypes.Name, result.Username),
            new Claim(ClaimTypes.Role, result.Roleid.ToString())
        };

                var tokenOptions = new JwtSecurityToken(
                    claims: claims,
                    expires: DateTime.UtcNow.AddHours(24),
                    signingCredentials: signingCredentials,
                    issuer: issuer,
                    audience: audience
                );

                var tokenString = new JwtSecurityTokenHandler().WriteToken(tokenOptions);
                return tokenString;
            }
        }
    }
}
