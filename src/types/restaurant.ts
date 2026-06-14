export interface Restaurant {
  id?: string;
  name: string;
  category: string;
  rating: number;
  deliveryTime: string;
  deliveryFee: number;
  imageUrl: string;
  tags: string[];
  isOpen: boolean;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
}

export const CATEGORIES = ['Hamburguesas', 'Pizza', 'Sushi', 'Mexicana', 'Pollo', 'Italiana', 'China', 'Peruana'];
