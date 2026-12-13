terraform {
  required_version = ">= 1.5.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

resource "aws_security_group" "ueda_sg" {
  name        = "${var.project_name}-sg"
  description = "Seguridad para portal UEDA, Nginx, n8n y PostgreSQL"

  # SSH restringido a tu IP
  ingress {
    description = "SSH desde IP administrativa"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = [var.my_ip_cidr]
  }

  # HTTP (Nginx / Certbot)
  ingress {
    description = "HTTP publico"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # HTTPS
  ingress {
    description = "HTTPS publico"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Opcional: PostgreSQL restringido a tu IP para Power BI Desktop
  dynamic "ingress" {
    for_each = var.enable_pg_external ? [1] : []
    content {
      description = "PostgreSQL para Power BI desde IP local"
      from_port   = 5432
      to_port     = 5432
      protocol    = "tcp"
      cidr_blocks = [var.my_ip_cidr]
    }
  }

  egress {
    description = "Todo el trafico saliente"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name    = "${var.project_name}-sg"
    Project = var.project_name
  }
}

resource "aws_instance" "ueda_ec2" {
  ami                    = var.ami_id
  instance_type          = var.instance_type
  key_name               = var.key_name
  vpc_security_group_ids = [aws_security_group.ueda_sg.id]

  root_block_device {
    volume_size = var.root_volume_size
    volume_type = "gp3"
    encrypted   = true
  }

  user_data = <<-EOF
              #!/bin/bash
              set -e
              apt-get update -y
              apt-get install -y ca-certificates curl gnupg nginx
              install -m 0755 -d /etc/apt/keyrings
              curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg
              chmod a+r /etc/apt/keyrings/docker.gpg
              echo \
                "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
                $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null
              apt-get update -y
              apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
              usermod -aG docker ubuntu || true
              systemctl enable docker
              systemctl start docker
              systemctl enable nginx
              systemctl start nginx
              EOF

  tags = {
    Name    = "${var.project_name}-server"
    Project = var.project_name
  }
}

output "instance_id" {
  description = "ID de la instancia EC2"
  value       = aws_instance.ueda_ec2.id
}

output "public_ip" {
  description = "IP pública de la instancia (usar en DNS de Hostinger)"
  value       = aws_instance.ueda_ec2.public_ip
}

output "public_dns" {
  description = "DNS público de AWS"
  value       = aws_instance.ueda_ec2.public_dns
}