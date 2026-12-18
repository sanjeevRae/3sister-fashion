export const categories = ['Coats', 'Knitwear', 'Jackets', 'Boots', 'Skirts', 'Trousers', 'Dresses'] as const
type Category = typeof categories[number]
export const shop = '/collections/all'
export const phone = '9779851352207'
export const whatsapp = (message: string) => 'https://wa.me/' + phone + '?text=' + encodeURIComponent(message)
export const money = (price: number) => 'Rs. ' + price.toLocaleString('en-IN')
export const collection = (category: Category) => '/collections/' + category.toLowerCase()

function style(name: string, color: string, category: Category, price: number, ...photos: number[]) {
  const slug = (name + '-' + color).toLowerCase().replace(/[^a-z0-9]+/g, '-')
  return {
    name, color, category, price, slug,
    href: '/products/' + slug,
    images: photos.map(id => '/images/' + id + '.webp'),
    concept: photos[0] > 101,
    sizes: category === 'Boots' ? ['36','37','38','39','40'] : ['S','M','L','XL'],
  }
}
export type Product = ReturnType<typeof style>

// Numbers 1–101 refer to the boutique's original photo series.
// 102 onward are illustrated sample styles. All prices and sizes are for the demo.
export const products = [
  style('Long Check Coat', 'Charcoal', 'Coats', 5850, 3, 92, 6, 1),
  style('Button Neck Sweater', 'Slate', 'Knitwear', 2250, 99, 91, 101, 66),
  style('Hooded Puffer', 'Ruby', 'Jackets', 3950, 97, 53, 55, 57),
  style('Marled V-Neck Tunic', 'Ocean', 'Knitwear', 2450, 37, 94, 39, 31),
  style('Button Neck Sweater', 'Fuchsia', 'Knitwear', 2250, 98, 61, 63),
  style('Double Breasted Coat', 'Sand', 'Coats', 5250, 17, 20, 18, 19),
  style('Slouch Knee Boots', 'Black', 'Boots', 4600, 23, 22, 21),
  style('Soft Crew Sweater', 'Lavender', 'Knitwear', 1950, 8, 9, 7),
  style('Double Breasted Coat', 'Graphite', 'Coats', 5250, 93, 11, 14, 15),
  style('Marled V-Neck Tunic', 'Lilac', 'Knitwear', 2450, 96, 45, 44),
  style('Ruched Heel Boots', 'Wine', 'Boots', 4200, 34, 33, 35),
  style('Marled V-Neck Tunic', 'Heather', 'Knitwear', 2450, 50, 49),
  style('Button Neck Sweater', 'Crimson', 'Knitwear', 2250, 78, 79, 77),
  style('Button Neck Sweater', 'Navy', 'Knitwear', 2250, 83),
  style('Button Neck Sweater', 'Emerald', 'Knitwear', 2250, 84, 85),
  style('Button Neck Sweater', 'Ivory', 'Knitwear', 2250, 88, 90, 87),
  style('Chunky Turtleneck', 'Garnet', 'Knitwear', 2850, 102),
  style('Cable Crew Sweater', 'Ivory', 'Knitwear', 2700, 103),
  style('Gold Button Cardigan', 'Chocolate', 'Knitwear', 2650, 104),
  style('Cropped Cardigan', 'Rose', 'Knitwear', 2400, 105),
  style('Striped Crew Sweater', 'Black and White', 'Knitwear', 2150, 106),
  style('Ribbed Turtleneck', 'Forest', 'Knitwear', 2200, 107),
  style('Wrap Cardigan', 'Oatmeal', 'Knitwear', 2500, 108),
  style('Half Zip Sweater', 'Navy', 'Knitwear', 2600, 109),
  style('Cable Cardigan', 'Sky Blue', 'Knitwear', 2550, 110),
  style('Contrast V-Neck Sweater', 'Grey', 'Knitwear', 2350, 111),
  style('Cable Cardigan', 'Cherry', 'Knitwear', 2550, 112),
  style('Argyle Vest', 'Camel', 'Knitwear', 1950, 113),
  style('Long Double Breasted Coat', 'Ivory', 'Coats', 6250, 114),
  style('Long Belted Coat', 'Camel', 'Coats', 6500, 115),
  style('Short Peacoat', 'Charcoal', 'Coats', 4450, 116),
  style('Cropped Button Jacket', 'Tan', 'Jackets', 3850, 117),
  style('Quilted Jacket', 'Olive', 'Jackets', 3450, 118),
  style('Hooded Puffer', 'Black', 'Jackets', 3950, 119),
  style('Padded Vest', 'Cream', 'Jackets', 2900, 120),
  style('Short Puffer', 'Wine', 'Jackets', 3750, 121),
  style('Herringbone Blazer', 'Brown', 'Jackets', 4200, 122),
  style('Fitted Blazer', 'Black', 'Jackets', 3950, 123),
  style('Pocket Tweed Jacket', 'Blush', 'Jackets', 4150, 124),
  style('Denim Jacket', 'Blue', 'Jackets', 3550, 125),
  style('Pleated Midi Skirt', 'Garnet', 'Skirts', 2550, 126),
  style('Bias Midi Skirt', 'Chocolate', 'Skirts', 2350, 127),
  style('Check Mini Skirt', 'Graphite', 'Skirts', 2100, 128),
  style('Denim Midi Skirt', 'Indigo', 'Skirts', 2750, 129),
  style('Wide Leg Trousers', 'Black', 'Trousers', 2850, 130),
  style('Straight Leg Jeans', 'Cream', 'Trousers', 2900, 131),
  style('Straight Leg Jeans', 'Blue', 'Trousers', 2900, 132),
  style('Pleated Trousers', 'Chocolate', 'Trousers', 2950, 133),
  style('Ribbed Midi Dress', 'Black', 'Dresses', 3400, 134),
  style('Wrap Midi Dress', 'Garnet', 'Dresses', 3550, 135),
  style('Cable Knit Dress', 'Oatmeal', 'Dresses', 3750, 136),
  style('Fit and Flare Dress', 'Navy', 'Dresses', 3500, 137),
]
