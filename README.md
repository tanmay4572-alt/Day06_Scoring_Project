# Day 06 – Industry Scoring

This project classifies business industry using configured keyword rules and calculates an explainable score out of 100.

## Output format
`run_scoring.py` prints each business, its industry, Product/Service classification, score, component reasons, and a Pandas industry-wise summary (count, mean, max, min). It also saves `output/scoring_results.csv`.

## Scoring weights
- Industry identified: 40
- Product/Service identified: 30
- Geography matched: 20
- Contact available: 10

Total: 100. These weights reproduce the requested sample output. Confirm that they match the mentor-approved scoring contract before integrating into a shared repository.

Unknown industries receive zero industry and product points. The score is a rule-based completeness/match score, not a probability of conversion.

## Setup (Windows PowerShell)
```powershell
cd D:\Day06_Industry_Scoring
py -m pip install -r requirements.txt
py run_scoring.py
```

## Run tests
```powershell
py -m unittest discover -s tests -v
```

## Files
- `config/categories.json`: industry keywords
- `scoring.py`: classification, weight validation, scoring and reasons
- `fixtures/businesses.json`: 10 clearly labelled synthetic test records
- `run_scoring.py`: report and Pandas summary
- `output/scoring_results.csv`: generated report
- `tests/`: automated tests
