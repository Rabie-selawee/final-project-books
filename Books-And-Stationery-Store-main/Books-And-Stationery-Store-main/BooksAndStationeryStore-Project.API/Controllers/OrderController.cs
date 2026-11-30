using BooksAndStationeryStore_Project.Core.Models;
using BooksAndStationeryStore_Project.Core.Service;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace BooksAndStationeryStore_Project.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class OrderController : ControllerBase
    {
        private readonly IOrderService orderService;

        public OrderController(IOrderService _orderService)
        {
            orderService = _orderService;
        }

        [HttpGet]
        [Authorize]
        public List<Order> GetAllOrders()
        {
            return orderService.GetAllOrders();
        }

        [HttpPost]
        public IActionResult CreateOrder([FromBody] Order order)
        {
            if (order.OrderItems == null || order.OrderItems.Count == 0)
                return BadRequest(new { message = "An order must contain at least one item." });
            var orderId = orderService.CreateOrder(order);
            return Ok(new { orderId });
        }

        [HttpPut]
        [Authorize]
        [Route("Update/{id}")]
        public void UpdateOrder(Order order)
        {
            orderService.UpdateOrder(order);
        }

        [HttpDelete]
        [Authorize]
        [Route("Delete/{id}")]
        public void DeleteOrder(int id)
        {
            orderService.DeleteOrder(id);
        }

        [HttpGet]
        [Authorize]
        [Route("GetById/{id}")]
        public Order GetOrderById(int id)
        {
            return orderService.GetOrderById(id);
        }

        [HttpGet]
        [Authorize]
        [Route("GetAllOrderItems")]
        public async Task<List<Order>> GetAllOrderItems()
        {
            return await orderService.GetAllOrderItemsAsync();
        }
    }
}

