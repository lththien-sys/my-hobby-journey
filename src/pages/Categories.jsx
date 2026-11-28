
import { categories } from "@/data/categories";
import { Card, CardContent } from "@/components/ui/card";

export default function Categories({ hobbies }) {
  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h2>Danh mục sở thích</h2>
          <p>
            Tám lĩnh vực giúp bạn khám phá và phát triển bản thân.
          </p>
        </div>
      </div>

      <div className="category-page-grid">
        {categories.map((category, index) => {
          const items = hobbies.filter(
            (hobby) => hobby.categoryId === category.id
          );

          return (
            <Card className="category-page-card" key={category.id}>
              <CardContent className="p-5">
                <div
                  className="category-large-icon"
                  style={{ backgroundColor: category.color }}
                >
                  {String(index + 1).padStart(2, "0")}
                </div>

                <h3>{category.name}</h3>

                <p>{category.description}</p>

                <div className="category-count">
                  {items.length} sở thích đã lưu
                </div>

                {items.length > 0 && (
                  <div className="category-hobby-list">
                    {items.map((item) => (
                      <span key={item.id}>{item.name}</span>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
