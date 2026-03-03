-- Create database
CREATE DATABASE IF NOT EXISTS bloodconnect;
USE bloodconnect;

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create donors table
CREATE TABLE IF NOT EXISTS donors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    blood_group VARCHAR(5) NOT NULL,
    city VARCHAR(50) NOT NULL,
    state VARCHAR(50) NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    phone_number VARCHAR(15) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample data for testing
INSERT INTO donors (name, blood_group, city, state, pincode, phone_number) VALUES
('John Doe', 'O+', 'Mumbai', 'Maharashtra', '400001', '9876543210'),
('Jane Smith', 'A+', 'Delhi', 'Delhi', '110001', '9876543211'),
('Mike Johnson', 'B+', 'Bangalore', 'Karnataka', '560001', '9876543212'),
('Sarah Wilson', 'AB+', 'Chennai', 'Tamil Nadu', '600001', '9876543213'),
('David Brown', 'O-', 'Kolkata', 'West Bengal', '700001', '9876543214');