# CAP bookshop app to showcase `cds-plugin-ui5`

The bookshop CAP application showcases UI5 development on a CAP server. It contains these folders and files, following our recommended project layout:

File or Folder | Purpose
---------|----------
`app/` | content for UI frontends goes here
`db/` | your domain models and data go here
`srv/` | your service models and code go here
`package.json` | project metadata and configuration

## Classic HTML application links

`app/flp.html` is a plain HTML page used to verify that `cds-plugin-ui5` keeps classic application links alongside its UI5 application links. It is not a Fiori launchpad.

From the repository root, start the showcase with lazy loading enabled:

```sh
CDS_PLUGIN_UI5_LAZY_LOADING=true pnpm --filter cds-bookshop start
```

1. Open <http://localhost:4004/> and find the `flp.html` link in the web application list alongside the UI5 bookshop links.
2. Follow it to <http://localhost:4004/flp.html>. The page displays **Classic HTML application**.
3. Use **Back to the CAP welcome page** to return to the generated application list.

This also checks the regression reported in [issue #1520](https://github.com/ui5-community/ui5-ecosystem-showcase/issues/1520) when running with CAP 10.2: the classic page must remain listed after CAP populates the application links in the browser. The showcase's current dependency range uses CAP 9, whose welcome page is rendered on the server.

## Learn More

Learn more at https://cap.cloud.sap/docs/get-started/.

## License

This work is licensed under [Apache 2.0](../../LICENSE).

Built with care (and a lot of caffeine). If this helped you build, test, or ship, the next coffee — or drink — is on you when you bump into a contributor.
