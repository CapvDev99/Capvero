CREATE TABLE `companies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`industry` varchar(100) NOT NULL,
	`description` text,
	`revenue` int,
	`ebitda` int,
	`employees` int,
	`foundedYear` int,
	`location` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `companies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `forecasts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`valuationId` int NOT NULL,
	`years` text NOT NULL,
	`assumptions` text NOT NULL,
	`risks` text NOT NULL,
	`opportunities` text NOT NULL,
	`marketTrends` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `forecasts_id` PRIMARY KEY(`id`),
	CONSTRAINT `forecasts_valuationId_unique` UNIQUE(`valuationId`)
);
--> statement-breakpoint
CREATE TABLE `reports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`valuationId` int NOT NULL,
	`userId` int NOT NULL,
	`fileKey` varchar(500) NOT NULL,
	`fileUrl` varchar(1000) NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `reports_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `valuations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`companyId` int,
	`companyName` varchar(255) NOT NULL,
	`method` enum('EBITDA','DCF','MARKET','SUBSTANCE','PRACTITIONERS') NOT NULL,
	`inputData` text NOT NULL,
	`valuation` int NOT NULL,
	`valuationMin` int,
	`valuationMax` int,
	`details` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `valuations_id` PRIMARY KEY(`id`)
);
