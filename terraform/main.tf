provider "aws" {
  region = "ap-northeast-1"
}

resource "aws_s3_bucket" "my_bucket" {
  bucket = "hsk-test-bucket"

  tags = {
    Name        = "My S3 Bucket"
    Environment = "Dev"
  }
}