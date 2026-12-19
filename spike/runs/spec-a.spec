root = Add("Trucks", [scoreSection], "top")
scoreSection = Section("Truck score (last 30 days)", [scoreTable, leftOut], "0-100 per truck, based on how little each truck overpaid per gallon against a fair price. 100 is the best in your fleets.")
scoreTable = Table(scored, scoreCols, "-score", null, Highlight(3, "score", "Top 3"))
scoreCols = [Column("Truck", "truck.name"), Column("Fleet", "truck.fleet"), Column("Score", "score", "integer"), Column("Overpaid per gal", "overpaid_per_gal", "currency"), Column("Total overpaid", "savings", "currency"), Column("Gallons", "gallons", "number"), Column("Fills", "count", "integer")]
leftOut = Text("Left out: fuel efficiency (mpg), on-time deliveries and miles. The app has no odometer, mileage or delivery data, so the score uses fuel-price performance only, not the blend you asked for.", "dimmed")
scored = Compute(withTruck, [Field("overpaid_per_gal", "gallons > 0 ? savings / gallons : 0"), Field("score", "round(100 * (1 - norm(overpaid_per_gal)))")])
withTruck = Join(perTruck, "trucks", "truck_id", "truck")
perTruck = Totals("invoices", "truck_id", null, 30)
