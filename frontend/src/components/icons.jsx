import {
  ShoppingCart,
  User,
  ShoppingBasket,
  Truck,
  QrCode,
  MapPin,
  CreditCard,
  MessageSquare,
  ChevronDown,
  Image as ImageIcon,
  UploadCloud,
  Save,
  Pencil,
  Trash2,
  Search,
  Bell,
  Package,
  AlertTriangle,
  TrendingUp,
  RefreshCw,
  Plus,
  Minus,
  Clock,
  Check,
  X,
  Lock,
  ShoppingBag,
} from 'lucide-react'

// Re-export Lucide components under existing icon names for seamless compatibility
export function CartIcon({ size = 20, className = '', ...props }) {
  return <ShoppingCart size={size} className={className} {...props} />
}

export function UserIcon({ size = 20, className = '', ...props }) {
  return <User size={size} className={className} {...props} />
}

export function BasketIcon({ size = 20, className = '', ...props }) {
  return <ShoppingBasket size={size} className={className} {...props} />
}

export function TruckIcon({ size = 20, className = '', ...props }) {
  return <Truck size={size} className={className} {...props} />
}

export function QrIcon({ size = 20, className = '', ...props }) {
  return <QrCode size={size} className={className} {...props} />
}

export function MapPinIcon({ size = 20, className = '', ...props }) {
  return <MapPin size={size} className={className} {...props} />
}

export function CreditCardIcon({ size = 20, className = '', ...props }) {
  return <CreditCard size={size} className={className} {...props} />
}

export function MessageSquareIcon({ size = 20, className = '', ...props }) {
  return <MessageSquare size={size} className={className} {...props} />
}

export function ChevronDownIcon({ size = 18, className = '', ...props }) {
  return <ChevronDown size={size} className={className} {...props} />
}

export function PhotoPlaceholderIcon({ size = 28, className = '', ...props }) {
  return <ImageIcon size={size} className={className} {...props} />
}

export function CloudUploadIcon({ size = 16, className = '', ...props }) {
  return <UploadCloud size={size} className={className} {...props} />
}

export function SaveIcon({ size = 18, className = '', ...props }) {
  return <Save size={size} className={className} {...props} />
}

export function PencilIcon({ size = 16, className = '', ...props }) {
  return <Pencil size={size} className={className} {...props} />
}

export function TrashIcon({ size = 16, className = '', ...props }) {
  return <Trash2 size={size} className={className} {...props} />
}

export function SearchIcon({ size = 18, className = '', ...props }) {
  return <Search size={size} className={className} {...props} />
}

export function BellIcon({ size = 18, className = '', ...props }) {
  return <Bell size={size} className={className} {...props} />
}

export function BoxIcon({ size = 20, className = '', ...props }) {
  return <Package size={size} className={className} {...props} />
}

export function AlertTriangleIcon({ size = 20, className = '', ...props }) {
  return <AlertTriangle size={size} className={className} {...props} />
}

export function TrendingUpIcon({ size = 20, className = '', ...props }) {
  return <TrendingUp size={size} className={className} {...props} />
}

export function RefreshCwIcon({ size = 16, className = '', ...props }) {
  return <RefreshCw size={size} className={className} {...props} />
}

export function PlusIcon({ size = 14, className = '', ...props }) {
  return <Plus size={size} className={className} {...props} />
}

export function MinusIcon({ size = 14, className = '', ...props }) {
  return <Minus size={size} className={className} {...props} />
}

export function ClockIcon({ size = 20, className = '', ...props }) {
  return <Clock size={size} className={className} {...props} />
}

export function CheckIcon({ size = 16, className = '', ...props }) {
  return <Check size={size} className={className} {...props} />
}

export function XIcon({ size = 18, className = '', ...props }) {
  return <X size={size} className={className} {...props} />
}

export function LockIcon({ size = 22, className = '', ...props }) {
  return <Lock size={size} className={className} {...props} />
}

export function ShoppingBagIcon({ size = 20, className = '', ...props }) {
  return <ShoppingBag size={size} className={className} {...props} />
}

// Export raw Lucide icons directly if needed in any component
export * from 'lucide-react'
