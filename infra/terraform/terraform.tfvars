aws_region         = "us-east-1"
project_name       = "ueda"
instance_type      = "t3.small"
ami_id             = "ami-0a084a1652a5603a3" # Reemplaza por el AMI ID válido de tu región
key_name           = "JAC-LINUX"        # Reemplaza por tu Key Pair en AWS
my_ip_cidr         = "186.121.17.202/32"     # Reemplaza por tu IP pública actual (/32)
enable_pg_external = false                   # Cámbialo a true solo cuando conectes Power BI
root_volume_size   = 30