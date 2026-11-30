namespace BooksAndStationeryStore_Project.Core.DTO;

public class ProductSearchFilter
{
    public decimal? PublisherId { get; set; }
    public int? PublicationYear { get; set; }
    public decimal? MaxPrice { get; set; }
    public string? SortBy { get; set; } = "NAME";
}
