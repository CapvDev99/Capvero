import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { extractTextFromPDF, parseBexioBalanceSheet, parseBexioIncomeStatement } from "./lib/extractors/pdfExtractor";
import { extractFromExcel, extractFromCSV, mapBexioAccountsToCapvero, mapBexioIncomeStatementAccounts } from "./lib/extractors/excelCsvExtractor";
import { 
  createValuation, 
  getUserValuations, 
  getValuationById,
  createForecast,
  getForecastByValuationId,
  createReport,
  getReportsByUserId,
  createDetailedBalance,
  getDetailedBalancesByValuationId,
  createIncomeStatement,
  getIncomeStatementsByValuationId
} from "./db";
import { calculateComprehensive } from "./lib/valuations/comprehensive";
import { calculateDetailedValuation } from "./lib/valuations/detailed/detailedValuation";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Valuations Router
  valuations: router({
    // EBITDA Method
    calculateEBITDA: protectedProcedure
      .input(z.object({
        companyName: z.string(),
        ebitda: z.number().positive(),
        industry: z.string(),
        adjustments: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { calculateEBITDA } = await import("./lib/valuations/ebitda");
        const result = calculateEBITDA({
          ebitda: input.ebitda,
          industry: input.industry,
          adjustments: input.adjustments,
        });

        // Save to database
        await createValuation({
          userId: ctx.user.id,
          companyName: input.companyName,
          method: "EBITDA",
          inputData: JSON.stringify(input),
          valuation: result.valuationAvg,
          valuationMin: result.valuationMin,
          valuationMax: result.valuationMax,
          details: JSON.stringify(result),
        });

        return result;
      }),

    // DCF Method
    calculateDCF: protectedProcedure
      .input(z.object({
        companyName: z.string(),
        freeCashFlow: z.number().positive(),
        growthRate: z.number().min(0).max(1),
        discountRate: z.number().min(0).max(1),
        years: z.number().int().positive(),
        terminalGrowthRate: z.number().min(0).max(1),
      }))
      .mutation(async ({ ctx, input }) => {
        const { calculateDCF } = await import("./lib/valuations/dcf");
        const result = calculateDCF({
          freeCashFlow: input.freeCashFlow,
          growthRate: input.growthRate,
          discountRate: input.discountRate,
          years: input.years,
          terminalGrowthRate: input.terminalGrowthRate,
        });

        await createValuation({
          userId: ctx.user.id,
          companyName: input.companyName,
          method: "DCF",
          inputData: JSON.stringify(input),
          valuation: result.enterpriseValue,
          details: JSON.stringify(result),
        });

        return result;
      }),

    // Market Method
    calculateMarket: protectedProcedure
      .input(z.object({
        companyName: z.string(),
        revenue: z.number().positive(),
        ebitda: z.number().positive(),
        industry: z.string(),
        size: z.enum(["small", "medium", "large"]),
      }))
      .mutation(async ({ ctx, input }) => {
        const { calculateMarketValue } = await import("./lib/valuations/market");
        const result = calculateMarketValue({
          revenue: input.revenue,
          ebitda: input.ebitda,
          industry: input.industry,
          size: input.size,
        });

        await createValuation({
          userId: ctx.user.id,
          companyName: input.companyName,
          method: "MARKET",
          inputData: JSON.stringify(input),
          valuation: result.averageValuation,
          details: JSON.stringify(result),
        });

        return result;
      }),

    // Substance Method
    calculateSubstance: protectedProcedure
      .input(z.object({
        companyName: z.string(),
        fixedAssets: z.number().nonnegative(),
        currentAssets: z.number().nonnegative(),
        intangibleAssets: z.number().nonnegative(),
        currentLiabilities: z.number().nonnegative(),
        longTermLiabilities: z.number().nonnegative(),
        marketValueAdjustments: z.object({
          fixedAssets: z.number().optional(),
          intangibleAssets: z.number().optional(),
        }).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { calculateSubstanceValue } = await import("./lib/valuations/substance");
        const result = calculateSubstanceValue({
          fixedAssets: input.fixedAssets,
          currentAssets: input.currentAssets,
          intangibleAssets: input.intangibleAssets,
          currentLiabilities: input.currentLiabilities,
          longTermLiabilities: input.longTermLiabilities,
          marketValueAdjustments: input.marketValueAdjustments,
        });

        await createValuation({
          userId: ctx.user.id,
          companyName: input.companyName,
          method: "SUBSTANCE",
          inputData: JSON.stringify(input),
          valuation: result.substanceValue,
          details: JSON.stringify(result),
        });

        return result;
      }),

    // Practitioners Method
    calculatePractitioners: protectedProcedure
      .input(z.object({
        companyName: z.string(),
        averageProfit: z.number().positive(),
        capitalizationRate: z.number().min(0).max(1),
        substanceValue: z.number().nonnegative(),
        adjustments: z.object({
          ownerSalary: z.number().optional(),
          oneTimeExpenses: z.number().optional(),
        }).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { calculatePractitionersValue } = await import("./lib/valuations/practitioners");
        const result = calculatePractitionersValue({
          averageProfit: input.averageProfit,
          capitalizationRate: input.capitalizationRate,
          substanceValue: input.substanceValue,
          adjustments: input.adjustments,
        });

        await createValuation({
          userId: ctx.user.id,
          companyName: input.companyName,
          method: "PRACTITIONERS",
          inputData: JSON.stringify(input),
          valuation: result.practitionersValue,
          details: JSON.stringify(result),
        });

        return result;
      }),

    // Get user's valuations
    list: protectedProcedure.query(async ({ ctx }) => {
      return getUserValuations(ctx.user.id);
    }),

    // Get single valuation
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getValuationById(input.id);
      }),

    // Get time series data for charts
    getTimeSeriesData: protectedProcedure
      .input(z.object({ valuationId: z.number() }))
      .query(async ({ input }) => {
        const balances = await getDetailedBalancesByValuationId(input.valuationId);
        const incomeStatements = await getIncomeStatementsByValuationId(input.valuationId);
        
        console.log("[getTimeSeriesData] valuationId:", input.valuationId);
        console.log("[getTimeSeriesData] balances:", JSON.stringify(balances, null, 2));
        console.log("[getTimeSeriesData] incomeStatements:", JSON.stringify(incomeStatements, null, 2));
        
        // Combine data by year
        const timeSeriesData = balances.map((balance: any) => {
          const income = incomeStatements.find((i: any) => i.year === balance.year);
          const totalEquity = balance.shareCapital + balance.retainedEarnings + balance.currentYearProfit;
          const equityRatio = balance.totalAssets > 0 ? (totalEquity / balance.totalAssets) * 100 : 0;
          
          return {
            year: balance.year,
            revenue: income?.revenue || 0,
            ebitda: income?.ebitda || 0,
            equityRatio: Math.round(equityRatio * 10) / 10, // Round to 1 decimal
            totalAssets: balance.totalAssets,
          };
        });
        
        return timeSeriesData.sort((a: any, b: any) => a.year - b.year);
      }),

    // Get available industries
       calculateDetailed: protectedProcedure
      .input(
        z.object({
          companyName: z.string(),
          industry: z.string(),
          companySize: z.string(),
          balanceSheets: z.array(
            z.object({
              year: z.number(),
              cash: z.number(),
              accountsReceivable: z.number(),
              inventory: z.number(),
              prepaidExpenses: z.number(),
              otherCurrentAssets: z.number(),
              financialInvestments: z.number(),
              tangibleAssets: z.number(),
              intangibleAssets: z.number(),
              accountsPayable: z.number(),
              shortTermDebt: z.number(),
              accruedExpenses: z.number(),
              socialSecurityPayables: z.number(),
              otherCurrentLiabilities: z.number(),
              longTermDebt: z.number(),
              provisions: z.number(),
              shareCapital: z.number(),
              retainedEarnings: z.number(),
              currentYearProfit: z.number(),
            })
          ),
          incomeStatements: z.array(
            z.object({
              year: z.number(),
              revenue: z.number(),
              costOfGoodsSold: z.number(),
              personnelExpenses: z.number(),
              operatingExpenses: z.number(),
              ebitda: z.number(),
              depreciation: z.number(),
              ebit: z.number(),
              interestExpense: z.number(),
              taxExpense: z.number(),
              netProfit: z.number(),
            })
          ),
        })
      )
      .mutation(async ({ input, ctx }) => {
        console.log("[calculateDetailed] Starting calculation...");
        // Use real income statement data if available, otherwise estimate from balance sheet
        const latestBalance = input.balanceSheets[input.balanceSheets.length - 1];
        const latestIncomeStatement = input.incomeStatements[input.incomeStatements.length - 1];
        console.log("[calculateDetailed] Latest balance:", latestBalance);
        console.log("[calculateDetailed] Latest income statement:", latestIncomeStatement);
        
        let revenue: number;
        let ebitda: number;
        
        if (latestIncomeStatement && latestIncomeStatement.revenue > 0) {
          // Use real data from income statement
          revenue = latestIncomeStatement.revenue;
          ebitda = latestIncomeStatement.ebitda;
        } else {
          // Fallback: Estimate from balance sheet
          const totalAssets = latestBalance.cash + latestBalance.accountsReceivable + latestBalance.inventory + 
                             latestBalance.prepaidExpenses + latestBalance.otherCurrentAssets + 
                             latestBalance.financialInvestments + latestBalance.tangibleAssets + latestBalance.intangibleAssets;
          revenue = totalAssets * 1.5;
          ebitda = revenue * 0.15;
        }
        
        // Calculate detailed valuation
        console.log("[calculateDetailed] Calling calculateDetailedValuation with revenue:", revenue, "ebitda:", ebitda);
        const result = calculateDetailedValuation(
          input.balanceSheets, 
          revenue, 
          ebitda, 
          input.industry
        );
        console.log("[calculateDetailed] Calculation complete. Result:", result);

        // Calculate totals for detailed balance
        const totalLiabilities = latestBalance.accountsPayable + latestBalance.shortTermDebt + 
                                latestBalance.accruedExpenses + latestBalance.socialSecurityPayables + 
                                latestBalance.otherCurrentLiabilities + latestBalance.longTermDebt + 
                                latestBalance.provisions;
        const totalEquity = latestBalance.shareCapital + latestBalance.retainedEarnings + latestBalance.currentYearProfit;
        const totalLiabilitiesAndEquity = totalLiabilities + totalEquity;
        
        // Create valuation record
        console.log("[calculateDetailed] Saving to database...");
        const valuationId = await createValuation({
          userId: ctx.user.id,
          companyName: input.companyName,
          method: "COMPREHENSIVE",
          mode: "DETAILED",
          inputData: JSON.stringify(input),
          valuation: Math.round(result.valuation),
          valuationMin: Math.round(result.valuationMin),
          valuationMax: Math.round(result.valuationMax),
          details: JSON.stringify(result),
        });

        console.log("[calculateDetailed] Saved! ValuationId:", valuationId);
        
        // Save detailed balance data for each year
        console.log("[calculateDetailed] Saving balance sheets...");
        for (const balance of input.balanceSheets) {
          const totalAssets = balance.cash + balance.accountsReceivable + balance.inventory + 
                             balance.prepaidExpenses + balance.otherCurrentAssets + 
                             balance.financialInvestments + balance.tangibleAssets + balance.intangibleAssets;
          const totalLiabilities = balance.accountsPayable + balance.shortTermDebt + 
                                  balance.accruedExpenses + balance.socialSecurityPayables + 
                                  balance.otherCurrentLiabilities + balance.longTermDebt + 
                                  balance.provisions;
          const totalEquity = balance.shareCapital + balance.retainedEarnings + balance.currentYearProfit;
          const totalLiabilitiesAndEquity = totalLiabilities + totalEquity;
          
          await createDetailedBalance({
            valuationId,
            userId: ctx.user.id,
            year: balance.year,
            cash: balance.cash,
            accountsReceivable: balance.accountsReceivable,
            inventory: balance.inventory,
            prepaidExpenses: balance.prepaidExpenses,
            otherCurrentAssets: balance.otherCurrentAssets,
            financialInvestments: balance.financialInvestments,
            tangibleAssets: balance.tangibleAssets,
            intangibleAssets: balance.intangibleAssets,
            accountsPayable: balance.accountsPayable,
            shortTermDebt: balance.shortTermDebt,
            accruedExpenses: balance.accruedExpenses,
            socialSecurityPayables: balance.socialSecurityPayables,
            otherCurrentLiabilities: balance.otherCurrentLiabilities,
            longTermDebt: balance.longTermDebt,
            provisions: balance.provisions,
            shareCapital: balance.shareCapital,
            retainedEarnings: balance.retainedEarnings,
            currentYearProfit: balance.currentYearProfit,
            totalAssets,
            totalLiabilitiesAndEquity,
          });
        }
        
        // Save income statement data for each year
        console.log("[calculateDetailed] Saving income statements...");
        for (const income of input.incomeStatements) {
          await createIncomeStatement({
            valuationId,
            userId: ctx.user.id,
            year: income.year,
            revenue: income.revenue,
            costOfGoodsSold: income.costOfGoodsSold,
            personnelExpenses: income.personnelExpenses,
            operatingExpenses: income.operatingExpenses,
            ebitda: income.ebitda,
            depreciation: income.depreciation,
            ebit: income.ebit,
            interestExpense: income.interestExpense,
            taxExpense: income.taxExpense,
            netProfit: income.netProfit,
          });
        }
        
        console.log("[calculateDetailed] All data saved successfully!");
        return {
          valuationId: valuationId,
          result,
        };
      }),

    getIndustries: publicProcedure.query(async () => {
      const { getAvailableIndustries } = await import("./lib/valuations/ebitda");
      return getAvailableIndustries();
    }),

    // Comprehensive Valuation (All 5 Methods)
    calculateComprehensive: protectedProcedure
      .input(z.object({
        companyName: z.string(),
        industry: z.string(),
        companySize: z.enum(["small", "medium", "large"]),
        averages: z.object({
          revenue: z.number(),
          ebitda: z.number(),
          profit: z.number(),
        }),
        latestFinancials: z.object({
          assets: z.number(),
          liabilities: z.number(),
        }),
      }))
      .mutation(async ({ input, ctx }) => {
        const result = calculateComprehensive(input);
        
        // Save to database
        const valuation = await createValuation({
          userId: ctx.user.id,
          companyName: input.companyName,
          method: "COMPREHENSIVE",
          inputData: JSON.stringify(input),
          valuation: result.weightedAverage,
          valuationMin: result.recommendedPrice.min,
          valuationMax: result.recommendedPrice.max,
          details: JSON.stringify({
            methods: result.methods,
            recommendation: result.recommendation,
            keyInsights: result.keyInsights,
            overallConfidence: result.overallConfidence,
          }),
        });
        
        return {
          ...result,
          valuationId: valuation,
        };
      }),
  }),

  // AI Forecast Router
  forecast: router({
    // Generate forecast for a company
    generate: protectedProcedure
      .input(z.object({
        companyName: z.string(),
        industry: z.string(),
        revenue: z.number().positive(),
        ebitda: z.number().positive(),
        valuationId: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { generateForecast } = await import("./lib/ai/forecast");
        
        const result = await generateForecast({
          companyName: input.companyName,
          industry: input.industry,
          revenue: input.revenue,
          ebitda: input.ebitda,
        });

        // Save forecast to database if valuationId is provided
        if (input.valuationId) {
          await createForecast({
            valuationId: input.valuationId,
            years: JSON.stringify(result.years),
            assumptions: JSON.stringify(result.assumptions),
            risks: JSON.stringify(result.risks),
            opportunities: JSON.stringify(result.opportunities),
            marketTrends: JSON.stringify(result.marketTrends),
          });
        }

        return result;
      }),

    // Get forecast by valuation ID
    getByValuationId: protectedProcedure
      .input(z.object({ valuationId: z.number() }))
      .query(async ({ input }) => {
        const forecast = await getForecastByValuationId(input.valuationId);
        if (!forecast) return null;

        return {
          years: JSON.parse(forecast.years),
          assumptions: JSON.parse(forecast.assumptions),
          risks: JSON.parse(forecast.risks),
          opportunities: JSON.parse(forecast.opportunities),
          marketTrends: JSON.parse(forecast.marketTrends),
        };
      }),

    // Generate 3-year forecast with AI insights
    generateWithInsights: protectedProcedure
      .input(z.object({ valuationId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const { generateForecast } = await import("./lib/forecast/forecastEngine");
        const { generateAIInsights } = await import("./lib/forecast/aiInsights");
        
        // Get valuation data
        const valuation = await getValuationById(input.valuationId);
        if (!valuation) {
          throw new Error("Bewertung nicht gefunden");
        }

        // Get historical data (balance sheets and income statements)
        const balances = await getDetailedBalancesByValuationId(input.valuationId);
        const incomeStatements = await getIncomeStatementsByValuationId(input.valuationId);

        if (!balances || balances.length === 0 || !incomeStatements || incomeStatements.length === 0) {
          throw new Error("Keine historischen Daten gefunden. Bitte erstellen Sie zuerst eine detaillierte Bewertung.");
        }

        // Prepare historical data
        const historicalData = balances.map((balance, index) => {
          const income = incomeStatements[index];
          
          // Calculate totalEquity from components
          const totalEquity = balance.shareCapital + balance.retainedEarnings + balance.currentYearProfit;
          
          // Calculate totalLiabilities from components
          const currentLiabilities = balance.accountsPayable + balance.shortTermDebt + 
            balance.accruedExpenses + balance.socialSecurityPayables + balance.otherCurrentLiabilities;
          const longTermLiabilities = balance.longTermDebt + balance.provisions;
          const totalLiabilities = currentLiabilities + longTermLiabilities;
          
          return {
            year: balance.year,
            revenue: income?.revenue || 0,
            ebitda: income?.ebitda || 0,
            totalAssets: balance.totalAssets,
            totalEquity,
            totalLiabilities,
          };
        });

        // Generate forecast
        const forecastResult = generateForecast(historicalData);

        // Prepare company data for AI analysis
        const latestData = historicalData[historicalData.length - 1];
        const details = valuation.details ? JSON.parse(valuation.details) : null;
        
        // Parse details to get industry and size
        const valuationDetails = details || {};
        
        const companyData = {
          companyName: valuation.companyName,
          industry: valuationDetails.industry || "Allgemein",
          size: valuationDetails.size || "Mittel",
          revenue: latestData.revenue,
          ebitda: latestData.ebitda,
          equityRatio: (latestData.totalEquity / latestData.totalAssets) * 100,
          currentRatio: details?.ratios?.currentRatio || 1,
          growthRate: forecastResult.insights.averageGrowthRate,
        };

        // Generate AI insights
        const aiInsights = await generateAIInsights(companyData);

        // Save to database
        await createForecast({
          valuationId: input.valuationId,
          years: JSON.stringify(forecastResult.forecast),
          assumptions: JSON.stringify(forecastResult.insights),
          risks: JSON.stringify(aiInsights.risks),
          opportunities: JSON.stringify(aiInsights.opportunities),
          marketTrends: JSON.stringify(aiInsights.industryTrends),
        });

        return {
          forecast: forecastResult,
          aiInsights,
        };
      }),
  }),

  // Reports Router
  reports: router({
    // Generate PDF report for a valuation
    generate: protectedProcedure
      .input(z.object({
        valuationId: z.number(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { generateValuationReport } = await import("./lib/pdf/generator");
        
        // Get valuation data
        const valuation = await getValuationById(input.valuationId);
        if (!valuation) {
          throw new Error("Bewertung nicht gefunden");
        }

        // Get forecast if available
        const forecast = await getForecastByValuationId(input.valuationId);
        const forecastData = forecast ? {
          years: JSON.parse(forecast.years),
          assumptions: JSON.parse(forecast.assumptions),
          risks: JSON.parse(forecast.risks),
          opportunities: JSON.parse(forecast.opportunities),
        } : undefined;

        // Generate PDF
        const { fileKey, fileUrl, fileName } = await generateValuationReport(
          {
            valuationId: valuation.id,
            companyName: valuation.companyName,
            method: valuation.method,
            valuation: valuation.valuation,
            valuationMin: valuation.valuationMin || undefined,
            valuationMax: valuation.valuationMax || undefined,
            details: JSON.parse(valuation.details),
            createdAt: valuation.createdAt,
            forecast: forecastData,
          },
          ctx.user.id
        );

        // Save report metadata to database
        await createReport({
          valuationId: valuation.id,
          userId: ctx.user.id,
          fileKey,
          fileUrl,
          fileName,
        });

        return {
          fileUrl,
          fileName,
        };
      }),

    // Get user's reports
    list: protectedProcedure.query(async ({ ctx }) => {
      return getReportsByUserId(ctx.user.id);
    }),

    // Generate comprehensive report
    generateComprehensive: protectedProcedure
      .input(z.object({
        valuationId: z.number(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { generateComprehensiveReport } = await import("./lib/pdf/comprehensiveReport");
        
        // Get valuation data
        const valuation = await getValuationById(input.valuationId);
        if (!valuation) {
          throw new Error("Bewertung nicht gefunden");
        }

        if (valuation.method !== "COMPREHENSIVE") {
          throw new Error("Diese Funktion ist nur für umfassende Bewertungen verfügbar");
        }

        const details = JSON.parse(valuation.details);

        // Generate PDF
        const { fileKey, fileUrl, fileName } = await generateComprehensiveReport(
          {
            valuationId: valuation.id,
            companyName: valuation.companyName,
            methods: details.methods,
            weightedAverage: valuation.valuation,
            recommendedPrice: {
              min: valuation.valuationMin || valuation.valuation * 0.85,
              target: valuation.valuation,
              max: valuation.valuationMax || valuation.valuation * 1.15,
            },
            overallConfidence: details.overallConfidence,
            recommendation: details.recommendation,
            keyInsights: details.keyInsights,
            createdAt: valuation.createdAt,
          },
          ctx.user.id
        );

        // Save report metadata to database
        await createReport({
          valuationId: valuation.id,
          userId: ctx.user.id,
          fileKey,
          fileUrl,
          fileName,
        });

        return {
          fileUrl,
          fileName,
        };
      }),

    // Generate detailed report
    generateDetailed: protectedProcedure
      .input(z.object({
        valuationId: z.number(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { generateDetailedReportJsPDF } = await import("./lib/pdf/detailedReportJsPDF");
        
        // Get valuation data
        const valuation = await getValuationById(input.valuationId);
        if (!valuation) {
          throw new Error("Bewertung nicht gefunden");
        }

        if (valuation.mode !== "DETAILED") {
          throw new Error("Diese Funktion ist nur für detaillierte Bewertungen verfügbar");
        }

        const details = JSON.parse(valuation.details);

        // Generate PDF
        const { fileKey, fileUrl, fileName } = await generateDetailedReportJsPDF(
          {
            valuationId: valuation.id,
            companyName: valuation.companyName,
            valuation: valuation.valuation,
            valuationMin: valuation.valuationMin || valuation.valuation * 0.85,
            valuationMax: valuation.valuationMax || valuation.valuation * 1.15,
            ratios: details.ratios,
            adjustments: details.adjustments,
            confidence: details.confidence,
            explanation: details.explanation,
            recommendation: details.recommendation,
            createdAt: valuation.createdAt,
          },
          ctx.user.id
        );

        // Save report metadata to database
        await createReport({
          valuationId: valuation.id,
          userId: ctx.user.id,
          fileKey,
          fileUrl,
          fileName,
        });

        return {
          fileUrl,
          fileName,
        };
      }),
  }),

  // File Upload and Extraction
  fileExtraction: router({
    extractFromFile: protectedProcedure
      .input(z.object({
        fileData: z.string(), // base64 encoded file
        fileType: z.enum(["pdf", "excel", "csv"]),
        fileName: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        try {
          // Decode base64
          const buffer = Buffer.from(input.fileData, "base64");

          let balanceSheetData;
          let incomeStatementData;

          if (input.fileType === "pdf") {
            // Extract text from PDF
            const text = await extractTextFromPDF(buffer);
            // Parse both Bexio balance sheet and income statement
            balanceSheetData = parseBexioBalanceSheet(text);
            incomeStatementData = parseBexioIncomeStatement(text);
          } else if (input.fileType === "excel") {
            // Extract from Template Excel (3 years)
            const { extractBalanceSheetsFromTemplate, extractIncomeStatementsFromTemplate } = await import("./lib/extractors/templateExtractor");
            const balanceSheets = extractBalanceSheetsFromTemplate(buffer);
            const incomeStatements = extractIncomeStatementsFromTemplate(buffer);
            
            // Return all 3 years
            return {
              success: true,
              balanceSheets, // Array of 3 years
              incomeStatements, // Array of 3 years
            };
          } else if (input.fileType === "csv") {
            // Extract from CSV
            const csvString = buffer.toString("utf-8");
            const rows = extractFromCSV(csvString);
            balanceSheetData = mapBexioAccountsToCapvero(rows);
            incomeStatementData = mapBexioIncomeStatementAccounts(rows);
          } else {
            throw new Error("Unsupported file type");
          }

          return {
            success: true,
            balanceSheet: balanceSheetData,
            incomeStatement: incomeStatementData,
          };
        } catch (error: any) {
          console.error("[File Extraction] Error:", error);
          throw new Error(`Fehler beim Extrahieren der Datei: ${error.message}`);
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
