import pandas as pd

# Filter pandas dataframe by column names and values.
def filter_dataframe(df, filters):
    filtered = df
    for key in filters:
        filtered = filtered[filtered[key].isin(filters[key])]
    return filtered


def generate_scatterplot(df, countries, series):
    id_cols = ["Country Name", "Country Code", "Series Name", "Series Code"]

    filtered_data = filter_dataframe(df, {
        'Series Code': series, 
        'Country Code': countries,
    }).melt(id_vars=id_cols, var_name="Year", value_name="Value")

    # Add Region to data
    filtered_data["Region"] = filtered_data["Country Code"].map(
        country_data.set_index("Code")["Region"]
    )

    # Ensure values are numeric
    filtered_data["Value"] = pd.to_numeric(filtered_data["Value"], errors="coerce")

    # Pivot the table
    id_cols = ["Country Name", "Country Code", "Region", "Year"]
    result = filtered_data.pivot_table(index=id_cols, columns="Series Name", values="Value").reset_index()

    # Reorder columns to match original series order
    result = result[id_cols + pd.Series(series).map(series_names).dropna().tolist()]

    return result


def generate_population_pyramid(df, country_codes):
    """
    Generates a population pyramid dataset for the given country.
    """

    def cross_multiply_dataframes(total_df, percent_df):
        id_cols = ["Country Name", "Country Code", "Series Name", "Series Code"]

        total_df = total_df.melt(id_vars=id_cols, var_name='Year', value_name='Total')

        percent_df["Sex"] = percent_df["Series Code"].str.extract(r"\.(MA|FE)\.")
        percent_df["Sex"] = percent_df["Sex"].map({"MA": "Male", "FE": "Female"})
        percent_df["Ages"] = percent_df["Series Code"].str.extract(r"SP\.POP\.([^.]+)\.(?:MA|FE)\.5Y")
        percent_df["Ages"] = percent_df["Ages"].str.replace('UP', '+') \
            .str.replace(r'(\d{2})(\d{2})', r'\1-\2', regex=True) \
            .str.replace(r'0(\d)', r'\1', regex=True)
        percent_df = percent_df.melt(id_vars=id_cols + ["Sex", "Ages"], var_name="Year", value_name="Percent")

        merged = percent_df.merge(
            total_df,
            on=["Country Name", "Country Code", "Year"],
            suffixes=("_percent", "_total")
        )

        merged["Percent"] = pd.to_numeric(merged["Percent"], errors="coerce")
        merged["Total"] = pd.to_numeric(merged["Total"], errors="coerce")
        merged["Population"] = ((merged["Percent"] / 100) * merged["Total"]).round().astype("Int64")

        return merged[["Country Name", "Country Code", "Sex", "Ages", "Year", "Population"]].pivot_table(
            index=["Country Name", "Country Code", "Sex", "Ages"],
            columns="Year",
            values="Population",
            aggfunc="first",
            sort=False
        ).reset_index()

    age_codes = list(map(lambda i: str(i).zfill(2) + str('UP' if i + 4 > 80 else i + 4).zfill(2), range(0, 85, 5)))
    return pd.concat([
        cross_multiply_dataframes(
            filter_dataframe(df, {
                'Series Code': ['SP.POP.TOTL.FE.IN'],
                'Country Code': country_codes,
            }),
            filter_dataframe(df, {
                'Series Code': list(map(lambda code: f'SP.POP.{code}.FE.5Y', age_codes)),
                'Country Code': country_codes,
            }),
        ),
        cross_multiply_dataframes(
            filter_dataframe(df, {
                'Series Code': ['SP.POP.TOTL.MA.IN'],
                'Country Code': country_codes,
            }),
            filter_dataframe(df, {
                'Series Code': list(map(lambda code: f'SP.POP.{code}.MA.5Y', age_codes)),
                'Country Code': country_codes,
            }),
        )
    ], ignore_index=True)


wdi_data = pd.read_csv('data/wdi_data/wdi_data.csv')
series_data = pd.read_csv('data/wdi_data/series_codes.csv')
country_data = pd.read_csv('data/wdi_data/country_codes.csv')

series_names = series_data.set_index("Series Code")["Series Name"]
country_codes = country_data.set_index('Name')['Code'].to_dict()

# Replace country names with canonical versions.
wdi_data["Country Name"] = wdi_data["Country Code"].map(
    country_data.set_index("Code")["Name"]
)


with pd.option_context('display.max_rows', None, 'display.max_columns', None):

    # Create calculated fields.
    def create_calculated_series(wdi_data, series_code, series_name, values):
        series_names[series_code] = series_name
        new_series = wdi_data[wdi_data["Series Code"] == "SP.POP.TOTL"].copy()
        new_series["Series Code"] = series_code
        new_series["Series Name"] = series_names[series_code]
        new_series.iloc[:, 4:] = values
        return pd.concat([wdi_data, new_series], ignore_index=True)

    wdi_data = create_calculated_series(wdi_data,
        "CALC.NCRT", 
        "Natural change rate, crude (per 1,000 people)",
        wdi_data[wdi_data["Series Code"] == "SP.DYN.CBRT.IN"].iloc[:, 4:]
            .apply(pd.to_numeric, errors="coerce")
            .reset_index(drop=True)
        - wdi_data[wdi_data["Series Code"] == "SP.DYN.CDRT.IN"].iloc[:, 4:]
            .apply(pd.to_numeric, errors="coerce")
            .reset_index(drop=True)
    )

    wdi_data = create_calculated_series(wdi_data,
        "CALC.PGRT", 
        "Population growth rate, crude (per 1,000 people)",
        wdi_data[wdi_data["Series Code"] == "SP.POP.GROW"].iloc[:, 4:]
            .apply(pd.to_numeric, errors="coerce")
            .reset_index(drop=True) * 10
    )

    wdi_data = create_calculated_series(wdi_data,
        "CALC.RAGDP", 
        "Resource-adjusted GDP per capita (constant 2015 USD)",
        wdi_data[wdi_data["Series Code"] == "NY.GDP.PCAP.KD"].iloc[:, 4:]
            .apply(pd.to_numeric, errors="coerce")
            .reset_index(drop=True)
        * (1 - wdi_data[wdi_data["Series Code"] == "NY.GDP.TOTL.RT.ZS"].iloc[:, 4:]
            .apply(pd.to_numeric, errors="coerce")
            .reset_index(drop=True) / 100)
    )

    countries = country_data[country_data["Type"] == "Country"]["Code"].tolist()
    generate_population_pyramid(wdi_data, countries).to_csv(f'data/charts/pyramids.csv')

    generate_scatterplot(wdi_data, countries, [
        'SP.POP.TOTL', # Population
        'SP.DYN.CBRT.IN', # Birth rate
        'SP.DYN.CDRT.IN', # Death rate
        'CALC.NCRT', # Natural change rate
        'CALC.PGRT', # Population growth rate
        'SP.DYN.TFRT.IN', # Fertility rate
    ]).to_csv(f'data/charts/populations.csv')

    generate_scatterplot(wdi_data, countries, [
        'SP.POP.TOTL', # Population
        'SP.DYN.TFRT.IN', # Fertility rate
        'NY.GDP.PCAP.KD', # GDP per capita
        'CALC.RAGDP', # Resource-adjusted GDP per capita
    ]).to_csv(f'data/charts/fertility.csv')

    pd.concat([
        df := generate_scatterplot(wdi_data, countries, [
            'SP.POP.TOTL', # Population
        ]),
        df.assign(Region="World")
    ]).groupby(["Region", "Year"], as_index=False).sum(numeric_only=True).melt(
        id_vars=["Region", "Year"], 
        var_name="Series", 
        value_name="value"
    ).pivot_table(
        index=["Series", "Year"], 
        columns="Region", 
        values="value"
    ).reset_index().to_csv(f'data/charts/regions.csv')
