variable "aws_region" {
  description = "Región de AWS donde se creará la instancia"
  type        = string
  default     = "us-east-1"
}

variable "project_name" {
  description = "Nombre base para etiquetar recursos"
  type        = string
  default     = "ueda"
}

variable "instance_type" {
  description = "Tipo de instancia EC2 (suficiente para Docker + Postgres + NestJS + Nginx + n8n)"
  type        = string
  default     = "t3.small"
}

variable "ami_id" {
  description = "ID de la AMI (ej. Ubuntu Server 24.04 LTS en la región elegida)"
  type        = string
}

variable "key_name" {
  description = "Nombre del Key Pair existente en AWS para acceso SSH"
  type        = string
}

variable "my_ip_cidr" {
  description = "Tu IP pública en formato CIDR (ej. 181.50.10.20/32) para SSH y Power BI"
  type        = string
}

variable "enable_pg_external" {
  description = "Habilitar acceso externo al puerto 5432 desde my_ip_cidr (útil para Power BI)"
  type        = bool
  default     = false
}

variable "root_volume_size" {
  description = "Tamaño del disco raíz en GB"
  type        = number
  default     = 30
}