root = Add("Trucks", [scoreSection], "top")
scoreSection = Section("Truck score (last 30 days)", [scoreTable, leftOut], "0-100 per truck, based on how little each truck overpaid per gallon against a fair price. 100 is the best in your fleets.")
scoreTable = Table(scored, scoreCols, "-score", null, Highlight(5, "score", "Top 5"))
scoreCols = [Column("Truck", "truck.name"), Column("Fleet", "truck.fleet"), Column("Score", "score", "integer"), Column("Overpaid per gal", "overpaid_per_gal", "currency"), Column("Total overpaid", "savings", "currency"), Column("Gallons", "gallons", "number"), Column("Fills", "count", "integer")]
leftOut = Text("Left out: the double weight on efficiency. The app has no odometer, mileage or delivery data, so fuel efficiency (mpg), on-time deliveries and miles cannot be scored. The score still uses fuel-price performance only, so there is nothing to weight it against and the scores are unchanged. The top 5 trucks are now marked instead of the top 3.", "dimmed")
scored = Compute(withTruck, [Field("overpaid_per_gal", "gallons > 0 ? savings / gallons : 0"), Field("score", "round(100 * (1 - norm(overpaid_per_gal)))")])
withTruck = Join(perTruck, "trucks", "truck_id", "truck")
perTruck = Totals("invoices", "truck_id", null, 30)
